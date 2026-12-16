import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  summarizeWorkletTrace,
  startWorkletTrace,
  WORKLET_CALLBACK,
  WORKLET_CATEGORY,
} from './browser/synthetic-audio/deadline.mjs';

function callback(ts, dur) {
  return {
    cat: WORKLET_CATEGORY,
    name: WORKLET_CALLBACK,
    ph: 'X',
    pid: 1,
    tid: 2,
    ts,
    dur,
  };
}

test('external trace measures complete callbacks, including a partial final quantum', () => {
  const callbacks = [
    callback(6000, 300),
    callback(0, 100),
    callback(3000, 250),
    {
      ...callback(3000, 1),
      name: WORKLET_CALLBACK + ' (author script execution)',
    },
  ];
  const measured = summarizeWorkletTrace(callbacks, 48000, 257, false);
  assert.equal(measured.status, 'pass');
  assert.equal(measured.expectedBlocks, 3);
  assert.equal(measured.timedBlocks, 3);
  assert.equal(measured.budgetMs, 128000 / 48000);
  assert.equal(measured.p95Ms, 0.3);
  assert.equal(measured.p99Ms, 0.3);
  assert.equal(measured.maxComputeMs, 0.3);
  assert.equal(measured.overruns, 0);
});

test('all startup or tail callbacks are measured, never trimmed to fit expected active blocks', () => {
  const measured = summarizeWorkletTrace(
    [callback(0, 3000), callback(4000, 100), callback(7000, 100)],
    48000,
    256,
    false,
  );
  assert.equal(measured.expectedBlocks, 2);
  assert.equal(measured.observedBlocks, 3);
  assert.equal(measured.extraCallbacks, 1);
  assert.equal(measured.timedBlocks, 3);
  assert.equal(measured.status, 'overrun');
  assert.equal(measured.overruns, 1);
});

test('external trace reports a measured callback overrun instead of assuming continuity implies timing', () => {
  const measured = summarizeWorkletTrace(
    [callback(0, 3000)],
    48000,
    128,
    false,
  );
  assert.equal(measured.status, 'overrun');
  assert.equal(measured.timedBlocks, 1);
  assert.equal(measured.overruns, 1);
  assert.equal(measured.maxComputeMs, 3);
});

test('missing, excess, lossy, malformed, mixed-thread and duplicate samples are unverified, never zero overruns', () => {
  for (const [events, lost] of [
    [[], false],
    [[callback(0, 10)], false],
    [Array.from({ length: 131 }, (_, i) => callback(i * 100, 10)), false],
    [[callback(0, 10), callback(100, 10)], true],
    [[callback(0, 10), { ...callback(100, 10), ph: 'B' }], false],
    [[callback(0, 10), { ...callback(100, 10), dur: NaN }], false],
    [[callback(0, 10), { ...callback(100, 10), tid: 3 }], false],
    [[callback(0, 10), callback(0, 10)], false],
    [[callback(0, 10), callback(5, 10)], false],
  ]) {
    const measured = summarizeWorkletTrace(events, 48000, 256, lost);
    assert.equal(measured.status, 'unavailable');
    assert.equal(measured.timedBlocks, 0);
    assert.equal(measured.maxComputeMs, null);
    assert.equal(measured.overruns, null);
    assert.ok(measured.reason);
  }
});

test('trace collector waits for final batches after Tracing.end and isolates runs', async () => {
  const socket = new EventTarget();
  const emit = (method, params) =>
    socket.dispatchEvent(
      new MessageEvent('message', {
        data: JSON.stringify({ method, params }),
      }),
    );
  let endCount = 0;
  const call = async (method, params) => {
    if (method === 'Tracing.start') {
      assert.deepEqual(params.traceConfig.includedCategories, [
        WORKLET_CATEGORY,
      ]);
      emit('Tracing.dataCollected', { value: [callback(0, 100)] });
    } else if (method === 'Tracing.end') {
      endCount++;
      setImmediate(() => {
        emit('Tracing.dataCollected', { value: [callback(3000, 300)] });
        emit('Tracing.tracingComplete', { dataLossOccurred: false });
      });
    } else assert.fail('unexpected trace command');
  };
  const stop = await startWorkletTrace(call, socket, 2);
  const first = await stop(48000, 256);
  assert.equal(first.status, 'pass');
  assert.equal(first.timedBlocks, 2);
  const stopNext = await startWorkletTrace(call, socket, 2);
  const next = await stopNext(48000, 256);
  assert.deepEqual(next, first);
  assert.equal(endCount, 2);
});

test('trace collector rejects a truncated or overflowed capture', async () => {
  const socket = new EventTarget();
  const emit = (method, params) =>
    socket.dispatchEvent(
      new MessageEvent('message', {
        data: JSON.stringify({ method, params }),
      }),
    );
  for (const overflow of [false, true]) {
    const stop = await startWorkletTrace(
      async (method) => {
        if (method === 'Tracing.end') {
          emit('Tracing.dataCollected', {
            value: Array.from({ length: overflow ? 130 : 1 }, (_, i) =>
              callback(i * 3000, 100),
            ),
          });
          emit('Tracing.tracingComplete', { dataLossOccurred: !overflow });
        }
      },
      socket,
      1,
    );
    const report = await stop(48000, 128);
    assert.equal(report.status, 'unavailable');
    assert.equal(report.timedBlocks, 0);
    assert.equal(report.overruns, null);
    assert.match(report.reason, /trace data loss or capture limit/);
  }
});
