export function probeGraphics(createCanvas: () => HTMLCanvasElement) {
  function supports(mode: '2d' | 'webgl' | 'webgl2'): boolean {
    try {
      return createCanvas().getContext(mode) !== null;
    } catch {
      return false;
    }
  }

  return {
    webgl: supports('webgl2') || supports('webgl'),
    canvas2d: supports('2d'),
  };
}

export function detectCapabilities(
  environment: Window & typeof globalThis = window,
  doc: Document = document,
) {
  const audioContext = typeof environment.AudioContext === 'function';
  return {
    ...probeGraphics(() => doc.createElement('canvas')),
    secureContext: environment.isSecureContext,
    audioContext,
    audioWorklet:
      audioContext &&
      environment.isSecureContext &&
      'audioWorklet' in environment.AudioContext.prototype,
    worker: typeof environment.Worker === 'function',
    webAssembly: typeof environment.WebAssembly === 'object',
    webgpuApi: 'gpu' in environment.navigator,
    crossOriginIsolated: environment.crossOriginIsolated,
  };
}

export interface AudioUnlockStatus {
  state: 'locked' | 'unlocking' | 'running' | 'suspended' | 'closed' | 'error';
  message: string;
  sampleRate: number | null;
}

export function createAudioUnlock(
  createContext: () => AudioContext,
  publish: (status: AudioUnlockStatus) => void,
) {
  let context: AudioContext | undefined;
  let busy = false;
  let disposed = false;

  function reportState(): void {
    if (!context || disposed || busy) return;
    const state = context.state;
    publish({
      state: state === 'running' || state === 'closed' ? state : 'suspended',
      message:
        state === 'running'
          ? 'Audio context ready; no production sound connected.'
          : 'Audio is not running. Enable or resume it with a user gesture.',
      sampleRate: context.sampleRate,
    });
  }

  return {
    async unlock(): Promise<void> {
      if (busy || disposed) return;
      busy = true;
      publish({
        state: 'unlocking',
        message: 'Unlocking audio…',
        sampleRate: null,
      });
      try {
        if (!context || context.state === 'closed') {
          context?.removeEventListener('statechange', reportState);
          context = createContext();
          context.addEventListener('statechange', reportState);
        }
        // Start resume synchronously inside the user gesture, before awaiting.
        await context.resume();
        busy = false;
        reportState();
      } catch (cause) {
        if (!disposed) {
          publish({
            state: 'error',
            message:
              cause instanceof Error ? cause.message : 'Audio unlock failed.',
            sampleRate: context?.sampleRate ?? null,
          });
        }
      } finally {
        busy = false;
      }
    },
    dispose(): void {
      disposed = true;
      if (!context) return;
      context.removeEventListener('statechange', reportState);
      if (context.state !== 'closed') {
        void context.close().catch(() => undefined);
      }
    },
  };
}
