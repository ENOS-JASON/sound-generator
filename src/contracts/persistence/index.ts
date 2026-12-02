import {
  availableUnits,
  resolveDisplayUnit,
  type QuantityField,
  type QuantityKind,
} from '../configurator/units.ts';
import {
  validateVehicleDefinitionV2,
  type VehicleDefinitionV2,
} from '../vehicle-definition.ts';

export const WORKSPACE_VERSION = 1 as const;
export const MAX_WORKSPACE_BYTES = 512 * 1024;
export const MAX_DEBUG_SUMMARIES = 128;

type Scalar = string | number | boolean | null;
type ScalarMap = Readonly<Record<string, Scalar>>;

export interface DisplayUnitPreferences {
  readonly schemaVersion: 1;
  readonly quantityDefaults: Readonly<Partial<Record<QuantityKind, string>>>;
  readonly perStatOverrides: Readonly<
    Record<
      string,
      { readonly quantityKind: QuantityKind; readonly unitId: string }
    >
  >;
}

export interface WorkspaceState {
  readonly schemaVersion: 1;
  readonly workspaceId: string;
  readonly vehicle: VehicleDefinitionV2;
  readonly wizardDraft: ScalarMap;
  readonly userMix: {
    readonly gainsDb: Readonly<Record<string, number>>;
    readonly muted: Readonly<Record<string, boolean>>;
  };
  readonly expertCalibration: Readonly<
    Record<string, { readonly profileId: string; readonly revisionId: string }>
  >;
  readonly listener: 'cabin' | 'engine-bay' | 'roadside' | 'exhaust';
  readonly widgets: {
    readonly hidden: boolean;
    readonly placements: Readonly<
      Record<
        string,
        { readonly x: number; readonly y: number; readonly shown: boolean }
      >
    >;
  };
  readonly scenarioDraft: ScalarMap;
  readonly recentDebug: readonly {
    readonly channelId: string;
    readonly sampleCount: number;
    readonly lastTick: number;
    readonly minSI: number;
    readonly maxSI: number;
    readonly lastSI: number;
  }[];
  readonly displayUnits: DisplayUnitPreferences;
}

function invalid(message: string): never {
  throw new RangeError(message);
}

function record(value: unknown, path: string): Record<string, unknown> {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype &&
      Object.getPrototypeOf(value) !== null)
  ) {
    invalid(path + ': expected plain object');
  }
  return value as Record<string, unknown>;
}

function keys(
  value: Record<string, unknown>,
  expected: readonly string[],
  path: string,
): void {
  if (
    Object.keys(value).length !== expected.length ||
    expected.some((key) => !Object.hasOwn(value, key))
  ) {
    invalid(path + ': unknown or missing properties');
  }
}

export function workspaceIdentifier(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !/^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,127}$/.test(value) ||
    ['constructor', 'prototype', '__proto__'].includes(value)
  ) {
    invalid('invalid workspace identifier');
  }
  return value;
}

function entries(
  value: unknown,
  path: string,
  limit = 128,
): [string, unknown][] {
  const items = Object.entries(record(value, path));
  if (items.length > limit) invalid(path + ': too many entries');
  for (const [id] of items) workspaceIdentifier(id);
  return items;
}

function finite(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    invalid('expected finite number');
  }
  return value;
}

function integer(value: unknown): number {
  const number = finite(value);
  if (!Number.isSafeInteger(number) || number < 0) {
    invalid('expected nonnegative safe integer');
  }
  return number;
}

function boolean(value: unknown): void {
  if (typeof value !== 'boolean') invalid('expected boolean');
}

function scalars(value: unknown, path: string): void {
  for (const [, item] of entries(value, path)) {
    if (item === null || typeof item === 'boolean') continue;
    if (typeof item === 'string' && item.length <= 1024) continue;
    finite(item);
  }
}

function unit(kind: unknown, id: unknown): void {
  if (
    typeof kind !== 'string' ||
    typeof id !== 'string' ||
    !availableUnits(kind as QuantityKind).includes(id)
  ) {
    invalid('unknown or dimensionally incompatible display unit');
  }
}

export function emptyDisplayUnits(): DisplayUnitPreferences {
  return { schemaVersion: 1, quantityDefaults: {}, perStatOverrides: {} };
}

export function validateDisplayUnits(input: unknown): DisplayUnitPreferences {
  const prefs = record(input, 'displayUnits');
  keys(
    prefs,
    ['schemaVersion', 'quantityDefaults', 'perStatOverrides'],
    'displayUnits',
  );
  if (prefs.schemaVersion !== 1) invalid('unsupported display unit version');
  for (const [kind, id] of entries(
    prefs.quantityDefaults,
    'quantityDefaults',
    32,
  )) {
    unit(kind, id);
  }
  for (const [, raw] of entries(
    prefs.perStatOverrides,
    'perStatOverrides',
    512,
  )) {
    const override = record(raw, 'override');
    keys(override, ['quantityKind', 'unitId'], 'override');
    unit(override.quantityKind, override.unitId);
  }
  return JSON.parse(JSON.stringify(prefs)) as DisplayUnitPreferences;
}

/** Check the stored override against the actual field/channel dimension at use. */
export function workspaceDisplayUnit(
  field: QuantityField,
  prefs: DisplayUnitPreferences,
): string {
  const override = Object.hasOwn(prefs.perStatOverrides, field.fieldId)
    ? prefs.perStatOverrides[field.fieldId]
    : undefined;
  if (override && override.quantityKind !== field.quantityKind) {
    invalid('display unit override has wrong field dimension');
  }
  return resolveDisplayUnit(field, {
    quantityDefaults: prefs.quantityDefaults,
    perStatUnitIds: override ? { [field.fieldId]: override.unitId } : {},
  });
}

export function createWorkspace(
  workspaceId: string,
  factoryVehicle: VehicleDefinitionV2,
): WorkspaceState {
  if (factoryVehicle.control.kind !== 'mechanical') {
    invalid('factory vehicle must be mechanical');
  }
  return validateWorkspace({
    schemaVersion: WORKSPACE_VERSION,
    workspaceId,
    vehicle: factoryVehicle,
    wizardDraft: {},
    userMix: { gainsDb: {}, muted: {} },
    expertCalibration: {},
    listener: 'cabin',
    widgets: { hidden: false, placements: {} },
    scenarioDraft: {},
    recentDebug: [],
    displayUnits: emptyDisplayUnits(),
  });
}

/**
 * Version 0 is a narrow proposed migration fixture: same bounded domains,
 * without display-unit preferences. Unknown versions are never downgraded.
 */
export function validateWorkspace(input: unknown): WorkspaceState {
  const source = record(input, 'workspace');
  const fields = [
    'schemaVersion',
    'workspaceId',
    'vehicle',
    'wizardDraft',
    'userMix',
    'expertCalibration',
    'listener',
    'widgets',
    'scenarioDraft',
    'recentDebug',
    'displayUnits',
  ];
  let value = source;
  if (source.schemaVersion === 0) {
    keys(
      source,
      fields.filter((key) => key !== 'displayUnits'),
      'workspace v0',
    );
    value = { ...source, schemaVersion: 1, displayUnits: emptyDisplayUnits() };
  }
  keys(value, fields, 'workspace');
  if (value.schemaVersion !== WORKSPACE_VERSION)
    invalid('unsupported workspace version');
  workspaceIdentifier(value.workspaceId);
  validateVehicleDefinitionV2(value.vehicle);
  scalars(value.wizardDraft, 'wizardDraft');
  scalars(value.scenarioDraft, 'scenarioDraft');
  const mix = record(value.userMix, 'userMix');
  keys(mix, ['gainsDb', 'muted'], 'userMix');
  for (const [, gain] of entries(mix.gainsDb, 'gainsDb')) finite(gain);
  for (const [, muted] of entries(mix.muted, 'muted')) boolean(muted);
  for (const [, raw] of entries(value.expertCalibration, 'expertCalibration')) {
    const reference = record(raw, 'calibration reference');
    keys(reference, ['profileId', 'revisionId'], 'calibration reference');
    workspaceIdentifier(reference.profileId);
    workspaceIdentifier(reference.revisionId);
  }
  if (
    !['cabin', 'engine-bay', 'roadside', 'exhaust'].includes(
      value.listener as string,
    )
  ) {
    invalid('unknown listening perspective');
  }
  const widgets = record(value.widgets, 'widgets');
  keys(widgets, ['hidden', 'placements'], 'widgets');
  boolean(widgets.hidden);
  for (const [, raw] of entries(widgets.placements, 'placements')) {
    const placement = record(raw, 'widget placement');
    keys(placement, ['x', 'y', 'shown'], 'widget placement');
    integer(placement.x);
    integer(placement.y);
    boolean(placement.shown);
  }
  if (
    !Array.isArray(value.recentDebug) ||
    value.recentDebug.length > MAX_DEBUG_SUMMARIES
  ) {
    invalid('recent debug summary limit exceeded');
  }
  for (const raw of value.recentDebug) {
    const summary = record(raw, 'debug summary');
    keys(
      summary,
      ['channelId', 'sampleCount', 'lastTick', 'minSI', 'maxSI', 'lastSI'],
      'debug summary',
    );
    workspaceIdentifier(summary.channelId);
    if (integer(summary.sampleCount) === 0) invalid('empty debug summary');
    integer(summary.lastTick);
    const min = finite(summary.minSI);
    const max = finite(summary.maxSI);
    const last = finite(summary.lastSI);
    if (min > last || last > max) invalid('invalid debug summary range');
  }
  validateDisplayUnits(value.displayUnits);
  const json = JSON.stringify(value);
  if (new TextEncoder().encode(json).byteLength > MAX_WORKSPACE_BYTES) {
    invalid('workspace exceeds byte budget');
  }
  return JSON.parse(json) as WorkspaceState;
}
