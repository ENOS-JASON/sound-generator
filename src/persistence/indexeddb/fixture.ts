import mechanical from '../../../tests/fixtures/contracts/i4-mechanical.v2.json';
import efi from '../../../tests/fixtures/contracts/i4-efi.v2.json';
import {
  createWorkspace,
  validateWorkspace,
} from '../../contracts/persistence/index.ts';
import { validateVehicleDefinitionV2 } from '../../contracts/vehicle-definition.ts';
import {
  PersistentWorkspaceStore,
  WORKSPACE_STORE_NAME,
} from './PersistentWorkspaceStore.ts';
import { exportWorkspaceZip, importWorkspaceZip } from './WorkspaceZip.ts';

const output = document.querySelector('#result')!;
const databaseName = 'ag-m0-18-fixture';
const initial = createWorkspace(
  'fixture',
  validateVehicleDefinitionV2(mechanical),
);
const selected = validateWorkspace({
  ...initial,
  vehicle: validateVehicleDefinitionV2(efi),
  displayUnits: {
    schemaVersion: 1,
    quantityDefaults: { power: 'hp', torque: 'Nm' },
    perStatOverrides: {
      boost: { quantityKind: 'pressure', unitId: 'psi' },
      oil: { quantityKind: 'pressure', unitId: 'bar' },
    },
  },
});
const store = new PersistentWorkspaceStore(initial, {
  databaseName,
  history: { maxCount: 1 },
});

async function damageCurrent(): Promise<void> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(WORKSPACE_STORE_NAME, 'readwrite');
      const records = tx.objectStore(WORKSPACE_STORE_NAME);
      const read = records.get(initial.workspaceId);
      read.onsuccess = () => {
        const value = read.result as { snapshots: { workspace: unknown }[] };
        value.snapshots[0]!.workspace = { schemaVersion: 999 };
        records.put(value, initial.workspaceId);
      };
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function run(): Promise<void> {
  const stage = new URLSearchParams(location.search).get('stage');
  if (stage === 'write') {
    await store.clear();
    const empty = await store.recover();
    const saved = await store.save(initial);
    const first = store.scheduleSave(initial);
    const second = store.scheduleSave(selected);
    const flushed = await store.flush();
    output.textContent = JSON.stringify({
      empty: empty.status,
      initial: empty.workspace.vehicle.control.kind,
      saved: saved.status,
      flushed: flushed.status,
      coalesced: (await first).status === (await second).status,
    });
  } else if (stage === 'read') {
    const result = await store.recover();
    const restored = await importWorkspaceZip(
      await exportWorkspaceZip(result.workspace),
    );
    output.textContent = JSON.stringify({
      status: result.status,
      controller: restored.vehicle.control.kind,
      units: restored.displayUnits,
      history: result.history.length,
      vehicleUnchanged:
        JSON.stringify(restored.vehicle) === JSON.stringify(efi),
    });
  } else if (stage === 'damage') {
    await damageCurrent();
    const result = await store.recover();
    output.textContent = JSON.stringify({
      status: result.status,
      controller: result.workspace.vehicle.control.kind,
    });
  }
}

void run().catch((error: unknown) => {
  output.textContent = JSON.stringify({ error: String(error) });
});
