import {
  MAX_WORKSPACE_BYTES,
  validateWorkspace,
  type WorkspaceState,
} from '../../contracts/persistence/index.ts';
import { packStore, unpackStore } from '../../recording/io/storedZip.ts';

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

async function digest(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}

/** Separate workspace kind; never interpreted as an imported trace. */
export async function exportWorkspaceZip(input: unknown): Promise<Blob> {
  const workspace = validateWorkspace(input);
  const manifest = encoder.encode(
    JSON.stringify({ kind: 'workspace-snapshot', version: 1, workspace }),
  );
  const integrity = encoder.encode(
    JSON.stringify({
      version: 1,
      bytes: manifest.byteLength,
      sha256: await digest(manifest),
    }),
  );
  return packStore(
    new Map([
      ['manifest.json', manifest],
      ['integrity.json', integrity],
    ]),
  );
}

export async function importWorkspaceZip(blob: Blob): Promise<WorkspaceState> {
  if (blob.size > MAX_WORKSPACE_BYTES + 4096) {
    throw new RangeError('workspace archive exceeds budget');
  }
  const entries = await unpackStore(blob);
  const manifest = entries.get('manifest.json');
  const integrity = entries.get('integrity.json');
  if (entries.size !== 2 || !manifest || !integrity || integrity.length > 512) {
    throw new Error('invalid workspace ZIP inventory');
  }
  const check = JSON.parse(decoder.decode(integrity)) as {
    version?: unknown;
    bytes?: unknown;
    sha256?: unknown;
  };
  if (
    check.version !== 1 ||
    check.bytes !== manifest.byteLength ||
    check.sha256 !== (await digest(manifest))
  ) {
    throw new Error('workspace integrity mismatch');
  }
  const value = JSON.parse(decoder.decode(manifest)) as {
    kind?: unknown;
    version?: unknown;
    workspace?: unknown;
  };
  if (value.kind !== 'workspace-snapshot' || value.version !== 1) {
    throw new Error('unsupported workspace ZIP format');
  }
  return validateWorkspace(value.workspace);
}
