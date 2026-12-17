// Mengubah isian bebas user menjadi argumen rumus.
import { Ctx, UserError, literal, numText, str } from '../actions/ctx';
import { isBlank, parseDate } from '../detect/values';
import type { Table } from '../detect/table';
import { mapCode } from '../xlsx/formula';

const COLUMN = /\[([^\][]+)\]/g;
const REF = String.raw`(?:(?:'(?:[^']|'')+'|[A-Za-z_][\w.]*)!)?\$?[A-Za-z]{1,3}\$?\d{1,7}(?::\$?[A-Za-z]{1,3}\$?\d{1,7})?|(?:(?:'(?:[^']|'')+'|[A-Za-z_][\w.]*)!)?\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3}`;
const TOKEN = String.raw`${REF}|"(?:[^"]|"")*"|\d+(?:[.,]\d+)?%?|TRUE|FALSE|#N/A|[-+*/^&=<>()\s]`;
const EXPRESSION = new RegExp(`^(?:${TOKEN})+$`, 'i');
const WITH_CALL = new RegExp(`^(?:[A-Za-z][\\w.]*(?=\\()|${TOKEN}|[,;])+$`, 'i');
const ONLY_REF = new RegExp(`^(?:${REF})$`);
const CALL = /^[-+(]*[A-Za-z][\w.]*\(.*\)/s;

/** Pecah di pemisah teratas, di luar tanda kutip, kurung, dan kurung kurawal. */
export function splitTop(s: string, sep: string): string[] {
  const out = ['']; let depth = 0, q = '';
  for (const c of s) {
    if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if ('({['.includes(c)) depth++; else if (')}]'.includes(c)) depth--;
    if (!q && !depth && c === sep) out.push(''); else out[out.length - 1] += c;
  }
  return out;
}
/** Rumus gaya Indonesia (titik koma, koma desimal) menjadi gaya yang dipakai mesin. Yang sudah gaya Inggris dibiarkan. */
export function fromLocal(f: string): string {
  let depth = 0, local = false;
  mapCode(f, (c) => { for (const x of c) { if (x === '{') depth++; else if (x === '}') depth--; else if (x === ';' && !depth) local = true; } return c; });
  if (!local) return f;
  depth = 0;
  return mapCode(f, (c) => c.replace(/(\d),(\d)|[{};]/g, (m, a, b) => { if (a) return `${a}.${b}`; if (m === '{') depth++; else if (m === '}') depth--; else return depth ? ';' : ','; return m; }));
}

export type Kind = 's' | 'r' | 'c' | 'x';
export interface Built { f: string; /** Merujuk ke sel di baris yang sedang dihitung. */ row: boolean; col?: number }

const columnOf = (t: Table, name: string) => { const n = name.trim().toLowerCase(), k = t.columns.find((x) => x.label.toLowerCase() === n || x.name.toLowerCase() === n); if (!k) throw new UserError(`Tidak ada kolom bernama "${name}" di tabel ini.`); return k; };
/** r = baris untuk isian per baris. Tanda X: rentang ditulis dengan nama sheet karena hasilnya di sheet baru. */
export function buildArg(text: string, kind: Kind, c: Ctx, r: number, withSheet: boolean): Built {
  let s = text.trim(), row = false, col: number | undefined;
  if (!s) return { f: '', row };
  const whole = /^\[([^\][]+)\]$/.exec(s);
  if (whole) { const k = columnOf(c.table, whole[1]!); col = k.c; }
  const hasColumn = new RegExp(COLUMN.source).test(s.replace(/"(?:[^"]|"")*"/g, ''));
  const swap = () => mapCode(s, (code) => code.replace(COLUMN, (_, n) => { const k = columnOf(c.table, n); if (k.type === 'number') col ??= k.c; if (kind === 'r' || kind === 'x') return withSheet ? c.X(k.c) : c.R(k.c); row = true; return withSheet ? c.ref(r, k.c) : c.at(r, k.c); }));
  if (hasColumn) { s = swap(); return { f: decimals(fromLocal(s)), row, col }; }
  if (kind === 'c') { const m = /^(<=|>=|<>|<|>|=)\s*(.+)$/s.exec(s); if (m && !s.startsWith('=')) { if (ONLY_REF.test(m[2]!)) return { f: `"${m[1]}"&${sheeted(m[2]!, c, withSheet)}`, row }; const L = literal(m[2]!); return { f: typeof L.js === 'number' && /^-?[\d.]+$/.test(L.f) ? `"${m[1]}${L.f}"` : typeof L.js === 'number' ? `"${m[1]}"&${L.f}` : str(`${m[1]}${m[2]}`), row }; } }
  if (kind === 'x') return { f: fromLocal(s.replace(/^=/, '')), row };
  if (s[0] === '=' && kind !== 'c') s = s.slice(1);
  if (/^(TRUE|BENAR)$/i.test(s)) return { f: 'TRUE', row };
  if (/^(FALSE|SALAH)$/i.test(s)) return { f: 'FALSE', row };
  const percent = /^(-?[\d.,]+)\s*%$/.exec(s); if (percent) { const L = literal(percent[1]!); if (typeof L.js === 'number') return { f: `${numText(L.js)}%`, row }; }
  if (/^[-+]?0\.\d+$/.test(s)) return { f: s, row };
  const number = literal(s); if (typeof number.js === 'number') return { f: number.f, row };
  const date = parseDate(s, 'dmy'); if (date !== null) return { f: literal(s, 'date').f, row };
  if (s[0] === '{' || CALL.test(s) || (/[A-Za-z]\(/.test(s) && WITH_CALL.test(s)) || (EXPRESSION.test(s) && !/^[-+*/^&=<>()\s]+$/.test(s))) { const f = decimals(fromLocal(s)); return { f: ONLY_REF.test(f) ? sheeted(f, c, withSheet) : f, row }; }
  return { f: str(s), row };
}
/** Koma di antara dua angka di luar kurung adalah desimal, bukan pemisah. */
const decimals = (f: string) => (/[({]/.test(f) ? f : mapCode(f, (c) => c.replace(/(\d),(\d)/g, '$1.$2')));
const sheeted = (ref: string, c: Ctx, withSheet: boolean) => (withSheet && !ref.includes('!') ? c.ref(0, 0).replace(/A1$/, ref) : ref);

export function checkSyntax(f: string): string | null {
  let depth = 0; const rest = f.replace(/"(?:[^"]|"")*"|'(?:[^']|'')*'/g, ''); if (rest.includes('"')) return 'Ada tanda kutip yang belum ditutup.';
  for (const x of rest) { if ('({'.includes(x)) depth++; else if (')}'.includes(x) && --depth < 0) return 'Kurung tutupnya kebanyakan.'; }
  return depth ? 'Ada kurung yang belum ditutup.' : null;
}
export const blank = (v: unknown) => isBlank(v as never) || v === '';
