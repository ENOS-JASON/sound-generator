<script lang="ts">
  import { onMount } from 'svelte';
  import {
    createAudioUnlock,
    detectCapabilities,
  } from '../../app/capabilities/index';
  import type { AudioUnlockStatus } from '../../app/capabilities/index';

  let { showPreview }: { showPreview: boolean } = $props();
  let capabilities = $state<ReturnType<typeof detectCapabilities> | null>(null);
  let audio = $state<AudioUnlockStatus>({
    state: 'locked',
    message: 'Audio requires a user gesture.',
    sampleRate: null,
  });
  let canvas = $state<HTMLCanvasElement>();
  let unlock: ReturnType<typeof createAudioUnlock> | undefined;

  onMount(() => {
    const detected = detectCapabilities();
    // Check the real preview canvas as well as the detached probe.
    try {
      const drawing = canvas?.getContext('2d');
      if (drawing) {
        drawing.fillStyle = '#303a49';
        drawing.fillRect(0, 0, 320, 48);
        drawing.fillStyle = '#ffffff';
        drawing.font = '16px system-ui';
        drawing.fillText('Canvas 2D capability fixture', 12, 29);
      } else {
        detected.canvas2d = false;
      }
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
</script>

<section class="capability-panel" aria-label="Browser capabilities">
  {#if capabilities}
    <p>
      <strong>Rendering:</strong>
      <span
        id="capability-render-mode"
        data-mode={capabilities.canvas2d ? '2d' : 'telemetry'}
      >
        {capabilities.canvas2d ? 'Canvas 2D fixture' : 'Telemetry only'}
      </span>
      · {capabilities.webgl
        ? 'WebGL detected; 3D not implemented'
        : 'WebGL unavailable'}
      · <a href="#/diagnostics">Open telemetry</a>
    </p>
    <p>
      <strong>Audio:</strong>
      <span
        id="capability-audio-status"
        role="status"
        data-state={capabilities.audioContext ? audio.state : 'unavailable'}
      >
        {capabilities.audioContext ? audio.message : 'AudioContext unavailable.'}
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
      <p>
        AudioWorklet unavailable; simulation and telemetry remain accessible.
      </p>
    {/if}
    <details>
      <summary>Capability details</summary>
      <p>
        Secure context: {capabilities.secureContext ? 'yes' : 'no'} · Worker:
        {capabilities.worker ? 'yes' : 'no'} · WebAssembly:
        {capabilities.webAssembly ? 'yes' : 'no'} · WebGPU API:
        {capabilities.webgpuApi ? 'detected' : 'unavailable'} · Cross-origin isolation:
        {capabilities.crossOriginIsolated ? 'yes' : 'no'}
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
