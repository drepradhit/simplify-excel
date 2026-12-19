import type { Table } from '../detect/table';
import { rangeA1, type Rect } from '../xlsx/ref';

/** Blok di grid jadi isian kolom: nomor kolom kalau sekolom penuh, selain itu alamat seperti "C5:F5". blank = sel kosong yang ikut diblok tepat sesudah isinya. */
export function blockOf(s: Rect & { wholeColumn: boolean }, t: Table, cellsIn: (x: Rect) => { r: number; c: number }[]): { value: number | string; blank?: { r: number; c: number } } | null {
  const x: Rect = { r1: s.r1, c1: s.c1, r2: s.r2, c2: s.c2 }, inTable = s.c1 <= t.c2 && s.c2 >= t.c1;
  const whole = s.wholeColumn || (s.r1 === t.header && s.r2 === t.header);
  if (whole) { if (!inTable) return null; x.r1 = t.r1; x.r2 = t.r2; x.c1 = Math.max(x.c1, t.c1); x.c2 = Math.min(x.c2, t.c2); if (x.c1 === x.c2) return { value: x.c1 }; }
  else if (inTable && s.r1 <= t.header && s.r2 > t.header) x.r1 = t.r1;
  const hit = cellsIn(x); if (!hit.length) return null;
  const b: Rect = { r1: Infinity, c1: Infinity, r2: -1, c2: -1 };
  for (const { r, c } of hit) { b.r1 = Math.min(b.r1, r); b.c1 = Math.min(b.c1, c); b.r2 = Math.max(b.r2, r); b.c2 = Math.max(b.c2, c); }
  const blank = whole ? undefined : x.r1 === x.r2 && x.c2 > b.c2 ? { r: x.r1, c: b.c2 + 1 } : x.c1 === x.c2 && x.r2 > b.r2 ? { r: b.r2 + 1, c: x.c1 } : undefined;
  const column = b.c1 === b.c2 && b.r1 === t.r1 && b.r2 === t.r2 && b.c1 >= t.c1 && b.c1 <= t.c2;
  return { value: column ? b.c1 : rangeA1(b), ...(blank ? { blank } : {}) };
}
