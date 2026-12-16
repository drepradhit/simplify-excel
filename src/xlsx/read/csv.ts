import { applyPatches, blankPackage } from '../patch/patcher';
import type { Patch } from '../patch/types';
import { FileError } from './package';

export function parseCsv(text: string): string[][] {
  const line = text.slice(0, text.search(/\r?\n|$/));
  const count = (c: string) => line.split(c).length;
  const sep = [';', '\t', ',', '|'].reduce((a, b) => (count(b) > count(a) ? b : a), ',');
  const rows: string[][] = [[]];
  let cur = '',
    q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = false;
      } else cur += c;
    } else if (c === '"' && !cur) q = true;
    else if (c === sep) {
      rows.at(-1)!.push(cur);
      cur = '';
    } else if (c === '\n') {
      rows.at(-1)!.push(cur.replace(/\r$/, ''));
      cur = '';
      rows.push([]);
    } else cur += c;
  }
  if (cur || rows.at(-1)!.length) rows.at(-1)!.push(cur.replace(/\r$/, ''));
  else rows.pop();
  return rows;
}

/** Angka polos langsung jadi angka. Format 1.234,56, tanggal, dan teks berawalan =, +, -, @ tetap teks; deteksi kolom yang menawarkan perbaikannya. */
export function csvToXlsx(bytes: Uint8Array): Uint8Array {
  if (!bytes.length) throw new FileError('empty');
  let text: string;
  if (bytes[0] === 0xff && bytes[1] === 0xfe) text = new TextDecoder('utf-16le').decode(bytes);
  else
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      text = new TextDecoder('windows-1252').decode(bytes);
    }
  if (text.includes('\0')) throw new FileError('not-excel');
  const patches: Patch[] = [];
  const rows = parseCsv(text.replace(/^\uFEFF/, '')),
    chars: number[] = [];
  for (const row of rows.slice(0, 500)) row.forEach((s, c) => (chars[c] = Math.max(chars[c] ?? 0, s.length)));
  chars.forEach((n, c) => patches.push({ type: 'setColumnWidth', sheet: 'Data', c, px: Math.min(320, Math.max(64, n * 7 + 14)) }));
  rows.forEach((row, r) =>
    row.forEach((s, c) => {
      if (s !== '')
        patches.push({
          type: 'setCell',
          sheet: 'Data',
          r,
          c,
          v: /^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(s) && !/^-?\d{1,3}\.\d{3}$/.test(s) ? +s : s,
        });
    }),
  );
  return applyPatches(blankPackage('Data'), patches).bytes;
}
