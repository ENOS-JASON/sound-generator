import assert from 'node:assert/strict';
import { cpus, release } from 'node:os';
import { startWorkletTrace } from './deadline.mjs';

export async function verifySyntheticAudioBrowser(
  call,
  evaluate,
  waitFor,
  origin,
  socket,
) {
  const { product, userAgent } = await call('Browser.getVersion');
  const browser = { product, userAgent };
  const failures = [];
  for (const [rate, scale, bin] of [
    [48000, 1, 20],
    [48000, 0.1, 2],
    [44100, 1, 20],
    [44100, 0.1, 2],
  ]) {
    const url =
      origin +
      '/sound-generator/src/audio/synthetic-worklet/diagnostic.html' +
      `?rate=${rate}&scale=${scale}`;
    await call('Page.navigate', { url });
    await waitFor(() =>
      evaluate(
        `location.href === ${JSON.stringify(url)} && !!document.querySelector('#run')?.onclick`,
      ),
    );
    const frameCount = Math.round((rate * 0.4) / scale);
    const stopTrace = await startWorkletTrace(
      call,
      socket,
      Math.ceil(frameCount / 128),
    );
    await evaluate(`document.querySelector('#rate').value = '${rate}';
      document.querySelector('#scale').value = '${scale}';
      document.querySelector('#run').click(); true`);
    const state = await waitFor(() =>
      evaluate(`(() => {
        const status = document.querySelector('#status');
        return ['complete', 'error'].includes(status.dataset.state) &&
          !document.querySelector('#run').disabled
          ? {state: status.dataset.state, text: status.textContent,
             report: document.querySelector('#report').textContent} : null;
      })()`),
    );
    const externalDeadline = await stopTrace(rate, frameCount);
    assert.equal(state.state, 'complete', state.text);
    const result = JSON.parse(state.report);
    // Preserve the in-worklet timing report independently; a missing global
    // Performance API is not a zero-cost callback. Browser-native timing has
    // its own coverage and clock provenance.
    console.log(
      'AG-M0-12 deadline evidence ' +
        JSON.stringify({
          sampleRate: rate,
          playbackScale: scale,
          browser,
          platform: process.platform,
          architecture: process.arch,
          cpu: cpus()[0]?.model ?? 'unknown',
          logicalProcessors: cpus().length,
          osRelease: release(),
          renderedFrames: result.renderedFrames,
          nonfiniteSamples: result.nonfiniteSamples,
          clippedSamples: result.clippedSamples,
          maxOutput: result.maxOutput,
          frameGaps: result.frameGaps,
          droppedFeatures: result.droppedFeatures,
          inWorkletDeadline: result.deadline,
          externalDeadline,
        }),
    );
    try {
      assert.equal(result.audioUnlocked, true);
      assert.equal(result.sampleRate, rate);
      assert.equal(result.playbackScale, scale);
      assert.equal(result.renderedFrames, Math.round((rate * 0.4) / scale));
      assert.equal(result.mode, 'physical');
      assert.equal(result.nonfiniteSamples, 0);
      assert.equal(result.clippedSamples, 0);
      assert.equal(result.frameGaps, 0);
      assert.equal(result.droppedFeatures, 0);
      assert.ok(result.maxOutput < 1);
      assert.ok(result.impulseCount > 0);
      assert.equal(result.rawCapturedFrames, 4096);
      assert.equal(result.captureFinite, true);
      assert.equal(result.features[0].peakBin, bin);
      assert.equal(result.meters.length, 4);
      assert.ok(result.deadline.budgetMs > 0);
      assert.equal(
        externalDeadline.status,
        'pass',
        JSON.stringify(externalDeadline),
      );
      assert.ok(externalDeadline.timedBlocks >= Math.ceil(frameCount / 128));
      assert.equal(
        externalDeadline.timedBlocks,
        externalDeadline.observedBlocks,
      );
      assert.equal(externalDeadline.overruns, 0);
      console.log(
        `PASS: synthetic audio ${rate} Hz ${scale}x ${JSON.stringify({
          frames: result.renderedFrames,
          firstPeakBin: result.features[0].peakBin,
          impulseCount: result.impulseCount,
          frameGaps: result.frameGaps,
          droppedFeatures: result.droppedFeatures,
          deadline: result.deadline,
          meters: result.meters,
        })}`,
      );
    } catch (error) {
      failures.push(error);
      console.error(
        `FAIL: synthetic audio ${rate} Hz ${scale}x: ${error.message}`,
      );
    }
  }
  if (failures.length)
    throw new AggregateError(failures, 'synthetic audio matrix failed');
}
