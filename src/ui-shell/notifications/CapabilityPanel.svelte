<script lang="ts">
  import { onMount } from 'svelte';
  import {
    createAudioUnlock,
    detectCapabilities,
    type AudioUnlockStatus,
  } from '../../app/capabilities/index';

  let { showPreview }: { showPreview: boolean } = $props();
  let capabilities = $state<ReturnType<typeof detectCapabilities> | null>(null);
  let audio = $state<AudioUnlockStatus>({
    state: 'locked',
    message: 'Audio requires a user gesture.',
    sampleRate: null,
  });
  let canvas = $state<HTMLCanvasElement>();
  let unlock: ReturnType<typeof createAudioUnlock> | undefined;
  let renderMode = $derived(capabilities?.canvas2d ? '2d' : 'telemetry');
  let renderLabel = $derived(
    capabilities?.canvas2d ? 'Canvas 2D fixture' : 'Telemetry only',
  );
  let webglLabel = $derived(
    capabilities?.webgl
      ? 'WebGL detected; 3D not implemented'
      : 'WebGL unavailable',
  );
  let audioState = $derived(
    capabilities?.audioContext ? audio.state : 'unavailable',
  );
  let audioMessage = $derived(
    capabilities?.audioContext ? audio.message : 'AudioContext unavailable.',
  );

  onMount(() => {
    const detected = detectCapabilities();
    // Check the real preview canvas as well as the detached probe.
    try {
      if (!canvas?.getContext('2d')) detected.canvas2d = false;
    } catch {
      detected.canvas2d = false;
    }
    capabilities = detected;
    if (detected.audioContext) {
      unlock = createAudioUnlock(
        () => new AudioContext(),
        (status) => (audio = status),
      );
    }
    return () => unlock?.dispose();
  });

  // Draw after DOM updates, and repaint when the Drive preview is revealed.
  $effect(() => {
    if (!showPreview || !capabilities?.canvas2d || !canvas) return;
    const drawing = canvas.getContext('2d');
    if (!drawing) return;
    drawing.fillStyle = '#303a49';
    drawing.fillRect(0, 0, canvas.width, canvas.height);
    drawing.fillStyle = '#ffffff';
    drawing.font = '16px system-ui';
    drawing.fillText('Canvas 2D capability fixture', 12, 29);
  });
</script>

<section class="capability-panel" aria-label="Browser capabilities">
  {#if capabilities}
    <p>
      <strong>Rendering:</strong>
      <span id="capability-render-mode" data-mode={renderMode}>
        {renderLabel}
      </span>
      · <span id="capability-webgl-status">{webglLabel}</span> ·
      <a href="#/diagnostics">Open telemetry</a>
    </p>
    <p>
      <strong>Audio:</strong>
      <span id="capability-audio-status" role="status" data-state={audioState}>
        {audioMessage}
        {#if audio.sampleRate !== null}
          ({audio.sampleRate} Hz)
        {/if}
      </span>
      {#if capabilities.audioContext}
        <button
          id="unlock-audio"
          disabled={audio.state === 'running' || audio.state === 'unlocking'}
          onclick={() => void unlock?.unlock()}
        >
          Enable / resume audio
        </button>
      {/if}
    </p>
    {#if audio.state === 'error'}
      <p role="alert">Audio unavailable: {audio.message}</p>
    {/if}
    {#if !capabilities.audioWorklet}
      <p>AudioWorklet unavailable. Telemetry remains accessible.</p>
    {/if}
    <details>
      <summary>Capability details</summary>
      <p>Secure context: {capabilities.secureContext ? 'yes' : 'no'}</p>
      <p>Worker: {capabilities.worker ? 'yes' : 'no'}</p>
      <p>WebAssembly: {capabilities.webAssembly ? 'yes' : 'no'}</p>
      <p>WebGPU API: {capabilities.webgpuApi ? 'detected' : 'unavailable'}</p>
      <p>
        Cross-origin isolation: {capabilities.crossOriginIsolated
          ? 'yes'
          : 'no'}
      </p>
    </details>
  {/if}
  <canvas
    id="capability-canvas"
    bind:this={canvas}
    width="320"
    height="48"
    hidden={!showPreview || !capabilities?.canvas2d}
    aria-label="Static Canvas 2D capability fixture"
  ></canvas>
</section>

<style>
  .capability-panel {
    margin-top: 1rem;
    padding: 0.75rem;
    border: 1px solid #d5d9df;
    border-radius: 0.5rem;
  }

  p {
    margin: 0 0 0.5rem;
  }

  button {
    font: inherit;
    margin-inline-start: 0.5rem;
  }

  canvas {
    max-width: 100%;
    margin-top: 0.5rem;
  }
</style>
