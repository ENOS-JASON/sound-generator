/**
 * Chromium's browser-side tracing measures the complete native worklet
 * Process scope (including author JS and native marshaling) without requiring
 * a Performance API inside AudioWorkletGlobalScope. Trace duration is elapsed
 * time, not CPU time or evidence of physical-device underruns.
 */
export const WORKLET_CATEGORY = 'disabled-by-default-audio-worklet';
export const WORKLET_CALLBACK = 'AudioWorkletProcessor::Process';

const QUANTUM = 128;
// The native scope can run before the asynchronous start message arrives;
// include those callbacks conservatively, but cap startup/tail overhead.
const MAX_EXTRA_CALLBACKS = 128;

export function isWorkletCallback(event) {
  return event.cat === WORKLET_CATEGORY && event.name === WORKLET_CALLBACK;
}

/** Fail closed if the trace cannot cover every active render quantum. */
export function summarizeWorkletTrace(
  events,
  sampleRate,
  renderedFrames,
  dataLoss,
) {
  if (
    !Number.isSafeInteger(sampleRate) ||
    sampleRate <= 0 ||
    !Number.isSafeInteger(renderedFrames) ||
    renderedFrames <= 0
  ) {
    throw new RangeError('invalid worklet timing inputs');
  }
  const budgetMs = (QUANTUM * 1000) / sampleRate;
  const expectedBlocks = Math.ceil(renderedFrames / QUANTUM);
  const callbacks = events.filter(isWorkletCallback);
  const incomplete = (reason) => ({
    source: 'chromium-cdp-native-worklet-process',
    status: 'unavailable',
    reason,
    budgetMs,
    expectedBlocks,
    observedBlocks: callbacks.length,
    extraCallbacks: null,
    timedBlocks: 0,
    p95Ms: null,
    p99Ms: null,
    maxComputeMs: null,
    overruns: null,
  });
  if (dataLoss) return incomplete('trace data loss or capture limit');
  if (
    callbacks.length < expectedBlocks ||
    callbacks.length > expectedBlocks + MAX_EXTRA_CALLBACKS
  ) {
    return incomplete('callback coverage mismatch');
  }
  if (
    callbacks.some(
      (e) =>
        e.ph !== 'X' ||
        !Number.isFinite(e.dur) ||
        e.dur < 0 ||
        !Number.isFinite(e.ts) ||
        e.ts < 0 ||
        !Number.isSafeInteger(e.pid) ||
        !Number.isSafeInteger(e.tid),
    )
  ) {
    return incomplete('invalid or incomplete callback interval');
  }

  // The fixture creates exactly one node/context. Extra thread/process scopes
  // or overlapping intervals would make attribution ambiguous.
  const first = callbacks[0];
  if (callbacks.some((e) => e.pid !== first.pid || e.tid !== first.tid)) {
    return incomplete('multiple worklet threads');
  }
  const chronological = [...callbacks].sort((a, b) => a.ts - b.ts);
  if (
    chronological.some(
      (e, i) =>
        i > 0 &&
        (e.ts === chronological[i - 1].ts ||
          e.ts < chronological[i - 1].ts + chronological[i - 1].dur),
    )
  ) {
    return incomplete('overlapping or duplicate callback intervals');
  }

  // CDP trace durations are microseconds. The trace begins before the only
  // node is constructed and ends after its context closes. Native callbacks
  // before the start message may be included: never trim them or silently
  // substitute idle timings for active callbacks. Compare every complete
  // interval to the budget; the caller independently checks frame continuity.
  const sortedMs = callbacks.map((e) => e.dur / 1000).sort((a, b) => a - b);
  const percentile = (q) => sortedMs[Math.ceil(q * sortedMs.length) - 1];
  const overruns = sortedMs.filter((ms) => ms > budgetMs).length;
  return {
    source: 'chromium-cdp-native-worklet-process',
    status: overruns === 0 ? 'pass' : 'overrun',
    budgetMs,
    expectedBlocks,
    observedBlocks: callbacks.length,
    extraCallbacks: callbacks.length - expectedBlocks,
    timedBlocks: sortedMs.length,
    p95Ms: percentile(0.95),
    p99Ms: percentile(0.99),
    maxComputeMs: sortedMs.at(-1),
    overruns,
  };
}

/**
 * Keep the trace consumer local to one fixture run. Never retain unrelated
 * events or an unbounded trace. Tracing.end can return before the final event
 * batch, so wait for tracingComplete before using any samples.
 */
export async function startWorkletTrace(call, socket, expectedBlocks) {
  const callbacks = [];
  let captureLost = false;
  let resolveComplete;
  const complete = new Promise((resolve) => {
    resolveComplete = resolve;
  });

  function onMessage({ data }) {
    const message = JSON.parse(data);
    if (message.method === 'Tracing.dataCollected') {
      for (const event of message.params.value) {
        if (!isWorkletCallback(event)) continue;
        if (callbacks.length >= expectedBlocks + MAX_EXTRA_CALLBACKS) {
          captureLost = true;
          continue;
        }
        callbacks.push(event);
      }
    } else if (message.method === 'Tracing.tracingComplete') {
      resolveComplete(Boolean(message.params.dataLossOccurred));
    }
  }

  socket.addEventListener('message', onMessage);
  try {
    await call('Tracing.start', {
      traceConfig: { includedCategories: [WORKLET_CATEGORY] },
      transferMode: 'ReportEvents',
    });
  } catch (error) {
    socket.removeEventListener('message', onMessage);
    throw error;
  }
  return async (sampleRate, renderedFrames) => {
    let timer;
    try {
      await call('Tracing.end');
      const dataLoss = await Promise.race([
        complete,
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new Error('worklet trace completion timed out')),
            10000,
          );
        }),
      ]);
      return summarizeWorkletTrace(
        callbacks,
        sampleRate,
        renderedFrames,
        dataLoss || captureLost,
      );
    } finally {
      clearTimeout(timer);
      socket.removeEventListener('message', onMessage);
    }
  };
}
