import {
  MAX_WORKSPACE_BYTES,
  validateWorkspace,
  type WorkspaceState,
} from '../../contracts/persistence/index.ts';

export const WORKSPACE_DB_NAME = 'sound-generator-workspaces';
export const WORKSPACE_STORE_NAME = 'workspaces';

export interface HistoryPolicy {
  readonly maxCount: number;
  readonly maxAgeMs: number;
  readonly maxBytes: number;
}

export const DEFAULT_HISTORY_POLICY: HistoryPolicy = Object.freeze({
  maxCount: 5,
  maxAgeMs: 7 * 24 * 60 * 60 * 1000,
  maxBytes: 2 * 1024 * 1024,
});

export interface WorkspaceSnapshot {
  readonly savedAt: number;
  readonly workspace: WorkspaceState;
}

export interface RecoveryResult {
  readonly status:
    'current' | 'recovered' | 'empty' | 'corrupt' | 'unavailable';
  readonly workspace: WorkspaceState;
  readonly history: readonly WorkspaceSnapshot[];
  readonly message?: string;
}

export interface SaveResult {
  readonly status: 'saved' | 'invalid' | 'unavailable' | 'cancelled';
  readonly message?: string;
}

export interface WorkspaceStoreOptions {
  readonly databaseName?: string;
  readonly factory?: () => IDBFactory | undefined;
  readonly history?: Partial<HistoryPolicy>;
  readonly debounceMs?: number;
  readonly now?: () => number;
}

interface StoredEnvelope {
  readonly schemaVersion: 1;
  readonly snapshots: readonly WorkspaceSnapshot[];
}

const MAX_HISTORY_COUNT = 32;
const MAX_HISTORY_BYTES = 8 * 1024 * 1024;
const MAX_HISTORY_AGE_MS = 365 * 24 * 60 * 60 * 1000;
const encoder = new TextEncoder();

function message(error: unknown): string {
  return error instanceof Error
    ? error.name + ': ' + error.message
    : String(error);
}

function boundedInt(value: number, max: number): number {
  if (!Number.isSafeInteger(value) || value < 0 || value > max) {
    throw new RangeError('invalid persistence limit');
  }
  return value;
}

function byteSize(snapshot: WorkspaceSnapshot): number {
  return encoder.encode(JSON.stringify(snapshot)).byteLength;
}

function envelope(raw: unknown, workspaceId: string) {
  if (raw === undefined)
    return { valid: [] as WorkspaceSnapshot[], damaged: false };
  if (!raw || typeof raw !== 'object')
    throw new Error('invalid workspace envelope');
  const input = raw as Partial<StoredEnvelope>;
  if (
    input.schemaVersion !== 1 ||
    !Array.isArray(input.snapshots) ||
    input.snapshots.length < 1 ||
    input.snapshots.length > MAX_HISTORY_COUNT + 1
  ) {
    throw new Error('unsupported or invalid workspace envelope');
  }
  const valid: WorkspaceSnapshot[] = [];
  let damaged = false;
  for (const item of input.snapshots) {
    try {
      if (!item || !Number.isSafeInteger(item.savedAt) || item.savedAt < 0) {
        throw new Error('invalid snapshot timestamp');
      }
      const workspace = validateWorkspace(item.workspace);
      if (workspace.workspaceId !== workspaceId) {
        throw new Error('workspace namespace mismatch');
      }
      valid.push({ savedAt: item.savedAt, workspace });
    } catch {
      damaged = true;
    }
  }
  return { valid, damaged };
}

export class PersistentWorkspaceStore {
  readonly #default: WorkspaceState;
  readonly #databaseName: string;
  readonly #factory: () => IDBFactory | undefined;
  readonly #history: HistoryPolicy;
  readonly #debounceMs: number;
  readonly #now: () => number;
  #lastGood: WorkspaceState;
  #tail: Promise<unknown> = Promise.resolve();
  #timer: ReturnType<typeof setTimeout> | undefined;
  #pending: WorkspaceState | undefined;
  #waiters: ((result: SaveResult) => void)[] = [];

  constructor(
    factoryState: WorkspaceState,
    options: WorkspaceStoreOptions = {},
  ) {
    this.#default = validateWorkspace(factoryState);
    if (this.#default.vehicle.control.kind !== 'mechanical') {
      throw new RangeError(
        'factory workspace must select mechanical controller',
      );
    }
    this.#lastGood = this.#default;
    this.#databaseName = options.databaseName ?? WORKSPACE_DB_NAME;
    this.#factory = options.factory ?? (() => globalThis.indexedDB);
    this.#now = options.now ?? Date.now;
    const policy = { ...DEFAULT_HISTORY_POLICY, ...options.history };
    this.#history = {
      maxCount: boundedInt(policy.maxCount, MAX_HISTORY_COUNT),
      maxAgeMs: boundedInt(policy.maxAgeMs, MAX_HISTORY_AGE_MS),
      maxBytes: boundedInt(policy.maxBytes, MAX_HISTORY_BYTES),
    };
    this.#debounceMs = boundedInt(options.debounceMs ?? 300, 60_000);
  }

  #enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.#tail.then(operation);
    this.#tail = result.catch(() => undefined);
    return result;
  }

  #open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const factory = this.#factory();
      if (!factory) throw new Error('IndexedDB unavailable');
      const request = factory.open(this.#databaseName, 1);
      let blocked = false;
      request.onblocked = () => {
        blocked = true;
        reject(new Error('IndexedDB upgrade blocked'));
      };
      request.onupgradeneeded = () => {
        request.result.createObjectStore(WORKSPACE_STORE_NAME);
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        if (blocked) {
          db.close();
          return;
        }
        db.onversionchange = () => db.close();
        resolve(db);
      };
    });
  }

  async #transaction<T>(
    mode: IDBTransactionMode,
    apply: (store: IDBObjectStore, raw: unknown) => T,
  ): Promise<T> {
    const db = await this.#open();
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction(WORKSPACE_STORE_NAME, mode);
        const store = tx.objectStore(WORKSPACE_STORE_NAME);
        let result!: T;
        let failure: unknown;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () =>
          reject(failure ?? tx.error ?? new Error('transaction aborted'));
        const request = store.get(this.#default.workspaceId);
        request.onsuccess = () => {
          try {
            result = apply(store, request.result as unknown);
          } catch (error) {
            failure = error;
            tx.abort();
          }
        };
      });
    } finally {
      db.close();
    }
  }

  #prune(history: readonly WorkspaceSnapshot[]): WorkspaceSnapshot[] {
    const retained: WorkspaceSnapshot[] = [];
    let bytes = 0;
    const cutoff = this.#now() - this.#history.maxAgeMs;
    for (const snapshot of history) {
      if (retained.length >= this.#history.maxCount) break;
      if (snapshot.savedAt < cutoff) continue;
      const size = byteSize(snapshot);
      if (size > this.#history.maxBytes - bytes) continue;
      retained.push(snapshot);
      bytes += size;
    }
    return retained;
  }

  #validate(input: unknown): WorkspaceState {
    const workspace = validateWorkspace(input);
    if (workspace.workspaceId !== this.#default.workspaceId) {
      throw new RangeError('workspace namespace mismatch');
    }
    return workspace;
  }

  recover(): Promise<RecoveryResult> {
    return this.#enqueue(async () => {
      try {
        const result = await this.#transaction<RecoveryResult>(
          'readonly',
          (_store, raw) => {
            if (raw === undefined) {
              return { status: 'empty', workspace: this.#default, history: [] };
            }
            try {
              const { valid, damaged } = envelope(
                raw,
                this.#default.workspaceId,
              );
              const current = valid[0];
              if (!current) throw new Error('no valid saved snapshot');
              return {
                status: damaged ? 'recovered' : 'current',
                workspace: current.workspace,
                history: this.#prune(valid.slice(1)),
                ...(damaged
                  ? { message: 'Invalid snapshot ignored; storage unchanged' }
                  : {}),
              };
            } catch (error) {
              return {
                status: 'corrupt',
                workspace: this.#lastGood,
                history: [],
                message: message(error),
              };
            }
          },
        );
        this.#lastGood = validateWorkspace(result.workspace);
        return result;
      } catch (error) {
        return {
          status: 'unavailable',
          workspace: validateWorkspace(this.#lastGood),
          history: [],
          message: message(error),
        };
      }
    });
  }

  save(input: unknown): Promise<SaveResult> {
    let workspace: WorkspaceState;
    try {
      workspace = this.#validate(input);
    } catch (error) {
      return Promise.resolve({ status: 'invalid', message: message(error) });
    }
    return this.#enqueue(async () => {
      try {
        const result = await this.#transaction<SaveResult>(
          'readwrite',
          (store, raw) => {
            let prior: WorkspaceSnapshot[];
            try {
              prior = envelope(raw, workspace.workspaceId).valid;
              if (raw !== undefined && prior.length === 0) {
                throw new Error(
                  'no recoverable snapshot; explicit clear required',
                );
              }
            } catch (error) {
              return { status: 'invalid', message: message(error) };
            }
            const current = {
              savedAt: boundedInt(this.#now(), Number.MAX_SAFE_INTEGER),
              workspace,
            };
            if (byteSize(current) > MAX_WORKSPACE_BYTES + 128) {
              throw new Error('snapshot exceeds byte budget');
            }
            const next: StoredEnvelope = {
              schemaVersion: 1,
              snapshots: [current, ...this.#prune(prior)],
            };
            store.put(next, workspace.workspaceId);
            return { status: 'saved' };
          },
        );
        if (result.status === 'saved') this.#lastGood = workspace;
        return result;
      } catch (error) {
        return { status: 'unavailable', message: message(error) };
      }
    });
  }

  /** Coalesce callers to the latest validated state; no work in solver/audio. */
  scheduleSave(input: unknown): Promise<SaveResult> {
    try {
      this.#pending = this.#validate(input);
    } catch (error) {
      return Promise.resolve({ status: 'invalid', message: message(error) });
    }
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      void this.flush();
    }, this.#debounceMs);
    return new Promise((resolve) => this.#waiters.push(resolve));
  }

  async flush(): Promise<SaveResult> {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    const pending = this.#pending;
    const waiters = this.#waiters.splice(0);
    this.#pending = undefined;
    const result: SaveResult = pending
      ? await this.save(pending)
      : { status: 'cancelled', message: 'No pending autosave' };
    for (const resolve of waiters) resolve(result);
    return result;
  }

  /** Explicit user action; cancels queued debounce before removing this key. */
  clear(): Promise<SaveResult> {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#pending = undefined;
    for (const resolve of this.#waiters.splice(0)) {
      resolve({ status: 'cancelled' });
    }
    return this.#enqueue(async () => {
      try {
        await this.#transaction('readwrite', (store) => {
          store.delete(this.#default.workspaceId);
        });
        this.#lastGood = this.#default;
        return { status: 'saved' };
      } catch (error) {
        return { status: 'unavailable', message: message(error) };
      }
    });
  }
}
