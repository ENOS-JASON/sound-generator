import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  createWorkspace,
  validateWorkspace,
  workspaceDisplayUnit,
} from '../src/contracts/persistence/index.ts';
import { quantityField } from '../src/contracts/configurator/units.ts';
import {
  exportWorkspaceZip,
  importWorkspaceZip,
} from '../src/persistence/indexeddb/WorkspaceZip.ts';
import { PersistentWorkspaceStore } from '../src/persistence/indexeddb/PersistentWorkspaceStore.ts';

const fixture = (kind) =>
  JSON.parse(
    readFileSync(
      new URL(`./fixtures/contracts/i4-${kind}.v2.json`, import.meta.url),
      'utf8',
    ),
  );
const initial = () => createWorkspace('test', fixture('mechanical'));

test('workspace ZIP restores EFI and independent units without changing vehicle', async () => {
  const state = initial();
  state.vehicle = fixture('efi');
  state.displayUnits.quantityDefaults = { power: 'hp', torque: 'Nm' };
  state.displayUnits.perStatOverrides = {
    boost: { quantityKind: 'pressure', unitId: 'psi' },
    oil: { quantityKind: 'pressure', unitId: 'bar' },
  };
  state.userMix.gainsDb.intake = -3;
  state.expertCalibration.intake = { profileId: 'cal', revisionId: 'r1' };
  const restored = await importWorkspaceZip(await exportWorkspaceZip(state));
  assert.deepEqual(restored, state);
  assert.equal(
    workspaceDisplayUnit(
      quantityField('boost', 'pressure', 'gauge'),
      restored.displayUnits,
    ),
    'psi',
  );
  assert.equal(
    workspaceDisplayUnit(
      quantityField('oil', 'pressure', 'absolute'),
      restored.displayUnits,
    ),
    'bar',
  );
  assert.deepEqual(restored.vehicle, fixture('efi'));
});

test('invalid units, raw research, unknown versions and corrupt ZIP rejected', async () => {
  const state = initial();
  assert.throws(() => validateWorkspace({ ...state, schemaVersion: 99 }));
  assert.throws(() => validateWorkspace({ ...state, rawResearch: [1] }));
  assert.throws(() =>
    validateWorkspace({
      ...state,
      displayUnits: {
        ...state.displayUnits,
        quantityDefaults: { pressure: 'hp' },
      },
    }),
  );
  const zip = await exportWorkspaceZip(state);
  await assert.rejects(importWorkspaceZip(zip.slice(0, zip.size - 1)));
});

test('legacy migration and storage denial preserve explicit ZIP backup', async () => {
  const state = initial();
  const { displayUnits, ...legacy } = state;
  assert.deepEqual(
    validateWorkspace({ ...legacy, schemaVersion: 0 }).displayUnits,
    displayUnits,
  );
  const store = new PersistentWorkspaceStore(state, {
    factory: () => undefined,
  });
  assert.equal((await store.recover()).status, 'unavailable');
  assert.equal((await store.save(state)).status, 'unavailable');
  assert.deepEqual(
    await importWorkspaceZip(await exportWorkspaceZip(state)),
    state,
  );
});
