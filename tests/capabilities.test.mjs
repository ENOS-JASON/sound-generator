import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createAudioUnlock,
  probeGraphics,
} from '../src/app/capabilities/index.ts';

test('graphics probe uses independent canvases and tolerates denied contexts', () => {
  let canvases = 0;
  assert.deepEqual(
    probeGraphics(() => {
      canvases++;
      return {
        getContext(mode) {
          if (mode === 'webgl2') throw new Error('denied');
          return mode === '2d' ? {} : null;
        },
      };
    }),
    { webgl: false, canvas2d: true },
  );
  assert.equal(canvases, 3);
  assert.deepEqual(
    probeGraphics(() => ({ getContext: () => null })),
    { webgl: false, canvas2d: false },
  );
});

class FakeContext extends EventTarget {
  state = 'suspended';
  sampleRate = 44100;
  attempts = 0;
  fail = false;

  async resume() {
    this.attempts++;
    if (this.fail) throw new Error('device denied');
    this.state = 'running';
    this.dispatchEvent(new Event('statechange'));
  }

  async close() {
    this.state = 'closed';
    this.dispatchEvent(new Event('statechange'));
  }

  suspend() {
    this.state = 'suspended';
    this.dispatchEvent(new Event('statechange'));
  }
}

test('audio is lazy, resumes after suspension and closes on disposal', async () => {
  const context = new FakeContext();
  const statuses = [];
  let created = 0;
  const audio = createAudioUnlock(
    () => {
      created++;
      return context;
    },
    (status) => statuses.push(status),
  );
  assert.equal(created, 0);
  await audio.unlock();
  assert.equal(statuses.at(-1).state, 'running');
  assert.equal(statuses.at(-1).sampleRate, 44100);
  context.suspend();
  assert.equal(statuses.at(-1).state, 'suspended');
  await audio.unlock();
  assert.equal(created, 1);
  assert.equal(context.attempts, 2);
  audio.dispose();
  assert.equal(context.state, 'closed');
  await audio.unlock();
  assert.equal(context.attempts, 2);
});

test('audio resume denial is visible and retryable', async () => {
  const context = new FakeContext();
  const statuses = [];
  context.fail = true;
  const audio = createAudioUnlock(
    () => context,
    (status) => statuses.push(status),
  );
  await audio.unlock();
  assert.equal(statuses.at(-1).state, 'error');
  assert.equal(statuses.at(-1).message, 'device denied');
  context.fail = false;
  await audio.unlock();
  assert.equal(statuses.at(-1).state, 'running');
  audio.dispose();
});
