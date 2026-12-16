import { convert, type Converted } from '../xlsx/read/convert';
import { FileError, openPackage, type FileErrorCode } from '../xlsx/read/package';
import { applyPatches } from '../xlsx/patch/patcher';
import { csvToXlsx } from '../xlsx/read/csv';
import type { Patch } from '../xlsx/patch/types';

export type Request =
  { id: number; op: 'open'; name: string; bytes: Uint8Array } | { id: number; op: 'export'; bytes: Uint8Array; patches: Patch[] };
export type Response =
  | { id: number; progress: [number, number] }
  | { id: number; error: FileErrorCode | 'unknown'; message: string }
  | { id: number; opened: Converted; bytes: Uint8Array }
  | { id: number; exported: Uint8Array; changed: string[] };

const post = (m: Response, t: Transferable[] = []) => (self as unknown as Worker).postMessage(m, t);
self.onmessage = (e: MessageEvent<Request>) => {
  const q = e.data;
  try {
    if (q.op === 'open') {
      const bytes = /\.(csv|tsv|txt)$/i.test(q.name) ? csvToXlsx(q.bytes) : q.bytes;
      const opened = convert(openPackage(bytes), { onProgress: (a, b) => post({ id: q.id, progress: [a, b] }) });
      post({ id: q.id, opened, bytes });
    } else {
      const r = applyPatches(q.bytes, q.patches);
      post({ id: q.id, exported: r.bytes, changed: r.changed });
    }
  } catch (err) {
    post({ id: q.id, error: err instanceof FileError ? err.code : 'unknown', message: String((err as Error)?.message ?? err) });
  }
};
