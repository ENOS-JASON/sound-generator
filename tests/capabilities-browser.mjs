import assert from 'node:assert/strict';

export async function verifyCapabilitiesBrowser(
  call,
  evaluate,
  waitFor,
  origin,
) {
  const path = origin + '/sound-generator/';
  const audioStatus = "document.querySelector('#capability-audio-status')";
  const renderStatus = "document.querySelector('#capability-render-mode')";
  const readAudio = () => evaluate(audioStatus + '?.dataset.state');
  const readMode = () => evaluate(renderStatus + '?.dataset.mode');
  const clickAudio = () =>
    evaluate("document.querySelector('#unlock-audio').click(); true");

  await call('Page.navigate', { url: path + '?capability=real#/drive' });
  await waitFor(async () => (await readAudio()) === 'locked');
  await clickAudio();
  await waitFor(async () => (await readAudio()) === 'running');
  const sampleRate = await evaluate(audioStatus + '.textContent.trim()');
  assert.match(sampleRate, /\d+ Hz/);

  await call('Page.enable');
  const { identifier } = await call('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      const noCanvas = location.search.includes('noCanvas');
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(mode, ...args) {
        if (noCanvas || mode.startsWith('webgl')) return null;
        return original.call(this, mode, ...args);
      };
      class MockAudio extends EventTarget {
        state = 'suspended';
        sampleRate = 44100;
        get audioWorklet() { return {}; }
        constructor() {
          super();
          window.__capAudio = this;
        }
        async resume() {
          if (window.__denyAudio) throw new Error('mock device denied');
          this.state = 'running';
          this.dispatchEvent(new Event('statechange'));
        }
        async close() { this.state = 'closed'; }
        suspend() {
          this.state = 'suspended';
          this.dispatchEvent(new Event('statechange'));
        }
      }
      Object.defineProperty(window, 'AudioContext', {
        value: noCanvas ? undefined : MockAudio, configurable: true,
      });
      window.__capabilityMock = noCanvas ? 'noCanvas' : 'mock';
    })()`,
  });
  try {
    await call('Page.navigate', { url: path + '?capability=mock#/drive' });
    await waitFor(() => evaluate("window.__capabilityMock === 'mock'"));
    await waitFor(async () => (await readAudio()) === 'locked');
    assert.equal(await readMode(), '2d');
    assert.equal(await readAudio(), 'locked');
    assert.equal(await evaluate('Boolean(window.__capAudio)'), false);
    const preview = await evaluate(`(() => {
      const canvas = document.querySelector('#capability-canvas');
      return {
        hidden: canvas.hidden,
        alpha: canvas.getContext('2d').getImageData(0, 0, 1, 1).data[3],
        webgl: document.querySelector('#capability-webgl-status').textContent.trim(),
        mock: window.__capabilityMock,
        probe: document.createElement('canvas').getContext('webgl') === null,
        hash: location.hash,
      };
    })()`);
    assert.equal(preview.hash, '#/drive');
    assert.equal(preview.hidden, false, JSON.stringify(preview));
    assert.ok(preview.alpha > 0, JSON.stringify(preview));
    assert.equal(preview.mock, 'mock');
    assert.equal(preview.probe, true, JSON.stringify(preview));
    assert.equal(preview.webgl, 'WebGL unavailable', JSON.stringify(preview));
    await evaluate('window.__denyAudio = true; true');
    await clickAudio();
    await waitFor(async () => (await readAudio()) === 'error');
    assert.equal(
      await evaluate("document.querySelector('[role=alert]').textContent"),
      'Audio unavailable: mock device denied',
    );
    await evaluate('window.__denyAudio = false; true');
    await clickAudio();
    await waitFor(async () => (await readAudio()) === 'running');
    await evaluate('window.__capAudio.suspend(); true');
    await waitFor(async () => (await readAudio()) === 'suspended');
    await clickAudio();
    await waitFor(async () => (await readAudio()) === 'running');
    await evaluate("location.hash = '#/diagnostics'; true");
    const telemetryReady = "!!document.querySelector('#domain-event-count')";
    await waitFor(() => evaluate(telemetryReady));
    assert.equal(await readAudio(), 'running');

    await call('Page.navigate', { url: path + '?capability=noCanvas#/drive' });
    await waitFor(() => evaluate("window.__capabilityMock === 'noCanvas'"));
    await waitFor(async () => (await readAudio()) === 'unavailable');
    assert.equal(await readMode(), 'telemetry');
    await evaluate("location.hash = '#/diagnostics'; true");
    await waitFor(() => evaluate(telemetryReady));
    await evaluate("document.querySelector('#step-mock').click(); true");
    assert.equal(
      await evaluate(
        "Number(document.querySelector('#simulation-tick').textContent)",
      ),
      1,
    );
  } finally {
    await call('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  }
  console.log(
    'PASS: browser capabilities, real audio unlock, mocked suspend/retry, WebGL and Canvas fallback, telemetry ' +
      sampleRate,
  );
}
