/** Alamat sel. Semua indeks baris dan kolom di kode ini mulai dari 0. */
export interface Rect {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

export const MAX_ROW = 1048576;
export const MAX_COL = 16384;

export function colName(c: number): string {
  let s = '';
  for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}
export function colIndex(s: string): number {
  let n = 0;
  for (const ch of s.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
}

type Abs = '' | '$' | 'r' | 'c';
/** abs: '' relatif, '$' dua-duanya dikunci, 'r' baris dikunci, 'c' kolom dikunci. */
export const a1 = (r: number, c: number, abs: Abs = '') =>
  `${abs === '$' || abs === 'c' ? '$' : ''}${colName(c)}${abs === '$' || abs === 'r' ? '$' : ''}${r + 1}`;
export const rangeA1 = (x: Rect, abs: Abs = '') =>
  x.r1 === x.r2 && x.c1 === x.c2 ? a1(x.r1, x.c1, abs) : `${a1(x.r1, x.c1, abs)}:${a1(x.r2, x.c2, abs)}`;

export function parseRef(ref: string): Rect {
  const [a = '', b = a] = ref.replace(/\$/g, '').split(':');
  const p = (s: string, end: boolean) => {
    const m = /^([A-Z]*)(\d*)$/i.exec(s);
    return { c: m?.[1] ? colIndex(m[1]) : end ? MAX_COL - 1 : 0, r: m?.[2] ? +m[2] - 1 : end ? MAX_ROW - 1 : 0 };
  };
  const x = p(a, false),
    y = p(b, true);
  return { r1: Math.min(x.r, y.r), c1: Math.min(x.c, y.c), r2: Math.max(x.r, y.r), c2: Math.max(x.c, y.c) };
}
export const parseSqref = (s: string | undefined) => (s ?? '').trim().split(/\s+/).filter(Boolean).map(parseRef);

export const quoteSheet = (name: string) =>
  /^[A-Za-z_][\w.]*$/.test(name) && !/^[A-Z]{1,3}\d+$/i.test(name) && !/^R\d*C\d*$/i.test(name) ? name : `'${name.replace(/'/g, "''")}'`;
