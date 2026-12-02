import assert from 'node:assert/strict';

export async function verifyPersistenceBrowser(
  call,
  evaluate,
  waitFor,
  origin,
) {
  const url =
    origin + '/sound-generator/src/persistence/indexeddb/fixture.html';
  async function stage(name) {
    await call('Page.navigate', { url: url + '?stage=' + name });
    return waitFor(async () => {
      const value = await evaluate(
        `location.search === '?stage=${name}' ? document.querySelector('#result')?.textContent : null`,
      );
      return value?.startsWith('{') ? JSON.parse(value) : null;
    });
  }
  assert.deepEqual(await stage('write'), {
    empty: 'empty',
    initial: 'mechanical',
    saved: 'saved',
    flushed: 'saved',
    coalesced: true,
  });
  const restored = await stage('read');
  assert.equal(restored.status, 'current');
  assert.equal(restored.controller, 'ecu');
  assert.equal(restored.history, 1);
  assert.equal(restored.vehicleUnchanged, true);
  assert.deepEqual(restored.units.quantityDefaults, {
    power: 'hp',
    torque: 'Nm',
  });
  assert.equal(restored.units.perStatOverrides.boost.unitId, 'psi');
  assert.equal(restored.units.perStatOverrides.oil.unitId, 'bar');
  assert.deepEqual(await stage('damage'), {
    status: 'recovered',
    controller: 'mechanical',
  });
  console.log(
    'PASS: IndexedDB reload, debounced save, EFI ZIP restore, bounded history and corrupt snapshot recovery',
  );
}
