import { strFromU8, unzipSync } from 'fflate';

export type Parts = Record<string, Uint8Array>;
export type FileErrorCode = 'password' | 'xls' | 'corrupt' | 'too-big' | 'not-excel' | 'empty';
export class FileError extends Error {
  constructor(public code: FileErrorCode) {
    super(code);
  }
}

const MAX_UNZIPPED = 1.5e9;

export function openPackage(bytes: Uint8Array): Parts {
  if (!bytes.length) throw new FileError('empty');
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf) {
    // Wadah OLE: xlsx berpassword menyimpan stream "EncryptedPackage" (UTF-16), selain itu xls lama
    const name = [...'EncryptedPackage'].flatMap((c) => [c.charCodeAt(0), 0]);
    for (let i = 0; i < bytes.length - name.length; i += 128) if (name.every((b, k) => bytes[i + k] === b)) throw new FileError('password');
    throw new FileError('xls');
  }
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new FileError('not-excel');
  let total = 0;
  let bad: FileError | null = null;
  let parts: Parts = {};
  try {
    parts = unzipSync(bytes, {
      filter(f) {
        total += f.originalSize;
        if (total > MAX_UNZIPPED) bad = new FileError('too-big');
        if (f.name.split(/[\\/]/).includes('..')) bad = new FileError('corrupt');
        return !bad;
      },
    });
  } catch {
    throw bad ?? new FileError('corrupt');
  }
  if (bad) throw bad;
  if (!parts['[Content_Types].xml']) throw new FileError('not-excel');
  return parts;
}

export const textOf = (p: Parts, name: string): string | undefined => {
  const b = p[name] ?? p[Object.keys(p).find((k) => k.toLowerCase() === name.toLowerCase()) ?? ''];
  return b && strFromU8(b).replace(/^﻿/, '');
};

export const dirOf = (p: string) => p.slice(0, p.lastIndexOf('/') + 1);
export const relsPath = (p: string) => `${dirOf(p)}_rels/${p.slice(p.lastIndexOf('/') + 1)}.rels`;
export function resolvePath(base: string, target: string): string {
  if (target.startsWith('/')) return target.slice(1);
  const out: string[] = dirOf(base).split('/').filter(Boolean);
  for (const s of target.split('/')) {
    if (s === '..') out.pop();
    else if (s !== '.') out.push(s);
  }
  return out.join('/');
}
