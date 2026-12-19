import type { Scalar } from '../xlsx/patch/types';
import { a1, colName, parseRef, quoteSheet, rangeA1 } from '../xlsx/ref';
import { detectTable, scalar, xfIndex, type Column, type Source, type Table } from '../detect/table';
import { isBlank, keyOf, parseDate, parseNumber, toSerial } from '../detect/values';
import type { Cond, OutCell } from './types';

export const HEAVY_ROWS = 3000;
/** Di atas ini mesin hitung grid butuh belasan detik per kolom, jadi semua aksi yang punya hitungan sendiri memakainya. */
export const HUGE_ROWS = 20000;
export class UserError extends Error {}

export class Ctx {
  constructor(public src: Source, public table: Table, public other: Table | null = null, public excel: 'old' | 'new' = 'old', public today = new Date()) {}
  get modern() { return this.excel === 'new'; }
  get t() { return this.table; }
  get n() { return this.table.r2 - this.table.r1 + 1; }
  get rows() { return Array.from({ length: this.n }, (_, i) => this.table.r1 + i); }
  rowsOf(t: Table) { return Array.from({ length: t.r2 - t.r1 + 1 }, (_, i) => t.r1 + i); }
  /** Sel berisi di dalam blok yang dipilih user, misalnya "C5:F5". */
  cellsIn(area: string) { const x = parseRef(area), out: { r: number; c: number; v: Scalar }[] = []; for (let r = x.r1; r <= x.r2; r++) for (let c = x.c1; c <= x.c2; c++) { const v = this.val(r, c); if (!isBlank(v)) out.push({ r, c, v }); } return out; }
  col(c: number | string, t = this.table): Column {
    if (typeof c === 'string') { const cells = this.cellsIn(c), at = cells.find((x) => typeof x.v === 'number') ?? cells[0], x = parseRef(c); return { c: x.c1, name: c, label: c, type: typeof at?.v === 'number' ? 'number' : at ? 'text' : 'empty', filled: cells.length, textNumbers: 0, numStyle: 'en', textDates: 0, dateOrder: 'ymd', samples: [], fmt: at && this.fmt(at.r, at.c), xf: at ? xfIndex(this.cell(at.r, at.c)?.s) : 0 }; }
    const k = t.columns.find((x) => x.c === c); if (!k) throw new UserError('Kolom yang dipilih sudah tidak ada di tabel.'); return k;
  }
  name(c: number | string, t = this.table) { return this.col(c, t).label; }
  /** Untuk kalimat: "kolom Nilai" atau "sel C5:F5". */
  where(c: number | string) { return `${typeof c === 'string' ? 'sel' : 'kolom'} ${this.name(c)}`; }
  cell(r: number, c: number, sheet = this.table.sheet) { return this.src.data(sheet)?.cellData?.[r]?.[c] as Parameters<typeof scalar>[0]; }
  val(r: number, c: number, sheet = this.table.sheet): Scalar { return scalar(this.cell(r, c, sheet)); }
  num(r: number, c: number): number { const v = this.val(r, c); return typeof v === 'number' ? v : 0; }
  fmt(r: number, c: number, sheet = this.table.sheet) { return this.src.style(this.cell(r, c, sheet)?.s).n?.pattern; }
  /** Rentang satu kolom di sheet yang sama, dikunci: $E$2:$E$61 */
  R(c: number | string, t = this.table) { if (typeof c === 'string') return rangeA1(parseRef(c), '$'); return rangeA1({ r1: t.r1, c1: c, r2: t.r2, c2: c }, '$').replace(/^([^:]+)$/, '$1:$1'); }
  /** Sama, lengkap dengan nama sheet: Penjualan!$E$2:$E$61 */
  X(c: number, t = this.table) { return `${quoteSheet(t.sheet)}!${this.R(c, t)}`; }
  /** Rujukan ke tabel kedua; nama sheet hanya ditulis kalau beda sheet. */
  O(c: number) { const t = this.other!; return t.sheet === this.table.sheet ? this.R(c, t) : this.X(c, t); }
  at(r: number, c: number) { return a1(r, c); }
  ref(r: number, c: number, t = this.table) { return `${quoteSheet(t.sheet)}!${a1(r, c)}`; }
  /** Salinan sel apa adanya beserta gayanya, untuk hasil berupa nilai. */
  copy(r: number, c: number, sheet = this.table.sheet): OutCell { const x = this.cell(r, c, sheet), p = this.src.style(x?.s).n?.pattern; return { v: scalar(x), ...(typeof x?.s === 'string' ? { xf: xfIndex(x.s) } : p ? { fmt: p } : {}) }; }
  header(c: number, t = this.table): OutCell { return { v: this.col(c, t).name || this.col(c, t).label, bold: true }; }
  /** Nilai unik menurut urutan kemunculan; sel kosong dilewati. */
  unique(c: number | string, t = this.table): { v: Scalar; r: number }[] { const seen = new Set<string>(), out: { v: Scalar; r: number }[] = []; for (const { r, v } of typeof c === 'string' ? this.cellsIn(c) : this.rowsOf(t).map((r) => ({ r, v: this.val(r, c, t.sheet) }))) { const k = keyOf(v); if (isBlank(v) || seen.has(k)) continue; seen.add(k); out.push({ v, r }); } return out; }
  tableOn(sheet: string) { return detectTable(this.src, sheet); }
}

export const str = (s: string) => `"${s.replace(/"/g, '""')}"`;
export const numText = (n: number) => String(n).replace(/e\+?/i, 'E');
/** Persen yang diketik user (11) menjadi 11% di rumus. */
export const pct = (n: number) => `${numText(n)}%`;

/** Isian bebas user: angka, tanggal ISO, atau teks. */
export function literal(v: string, type?: Column['type']): { js: Scalar; f: string } {
  const t = v.trim(), iso = /^(\d{4})-(\d\d)-(\d\d)$/.exec(t);
  if (iso) return { js: toSerial(+iso[1]!, +iso[2]!, +iso[3]!), f: `DATE(${+iso[1]!},${+iso[2]!},${+iso[3]!})` };
  if (type === 'date') { const d = parseDate(t, 'dmy'); if (d !== null) { const x = new Date((d - 25569) * 864e5); return { js: d, f: `DATE(${x.getUTCFullYear()},${x.getUTCMonth() + 1},${x.getUTCDate()})` }; } }
  if (type !== 'text') { const n = /^-?\d+(\.\d+)?$/.test(t) && !/^-?\d{1,3}\.\d{3}$/.test(t) ? +t : (parseNumber(t, 'id') ?? parseNumber(t, 'en')); if (n !== null && t) return { js: n, f: numText(n) }; }
  return { js: v, f: str(v) };
}

const wild = (s: string) => s.replace(/[~*?]/g, '~$&');
/** Pasangan rentang dan kriteria untuk SUMIFS, COUNTIFS, dan kawan-kawan. */
export function criteria(c: Ctx, conds: Cond[], range: (col: number) => string): string {
  return conds.map((k) => {
    const L = literal(k.v, c.col(k.c!).type), T = typeof L.js === 'string'; let q: string;
    if (k.op === 'empty') q = '""'; else if (k.op === 'filled') q = '"?*"'; else if (k.op === 'contains') q = str(`*${wild(k.v)}*`); else if (k.op === 'starts') q = str(`${wild(k.v)}*`); else if (k.op === 'ends') q = str(`*${wild(k.v)}`);
    else if (k.op === '=') q = T ? str(/^[<>=]/.test(k.v) ? `=${wild(k.v)}` : wild(k.v)) : L.f; else q = T ? str(k.op + wild(k.v)) : /^-?[\d.]+$/.test(L.f) ? `"${k.op}${L.f}"` : `"${k.op}"&${L.f}`;
    if (k.op === 'filled' && c.col(k.c!).type !== 'text') q = '"<>"';
    return `${range(k.c!)},${q}`;
  }).join(',');
}

/** Satu syarat sebagai ekspresi logika untuk IF. */
export function test(c: Ctx, k: Cond, ref: string): string {
  const L = literal(k.v, c.col(k.c!).type);
  switch (k.op) {
    case 'empty': return `TRIM(${ref})=""`;
    case 'filled': return `TRIM(${ref})<>""`;
    case 'contains': return `ISNUMBER(SEARCH(${str(wild(k.v))},${ref}))`;
    case 'starts': return `LEFT(${ref},${k.v.length})=${str(k.v)}`;
    case 'ends': return `RIGHT(${ref},${k.v.length})=${str(k.v)}`;
    default: return typeof L.js === 'number' && k.op !== '=' && k.op !== '<>' ? `AND(ISNUMBER(${ref}),${ref}${k.op}${L.f})` : `${ref}${k.op}${L.f}`;
  }
}

export function matches(c: Ctx, k: Cond, v: Scalar): boolean {
  const L = literal(k.v, c.col(k.c!).type).js, s = String(v ?? '').toLowerCase(), q = k.v.toLowerCase();
  switch (k.op) {
    case 'empty': return isBlank(v);
    case 'filled': return !isBlank(v);
    case 'contains': return s.includes(q);
    case 'starts': return s.startsWith(q);
    case 'ends': return s.endsWith(q);
    case '=': return typeof L === 'number' ? v === L : s === q;
    case '<>': return typeof L === 'number' ? v !== L : s !== q;
    default: { if (typeof L !== typeof v) return false; const d = typeof L === 'number' ? (v as number) - L : s.localeCompare(String(L).toLowerCase(), 'id'); return k.op === '>' ? d > 0 : k.op === '>=' ? d >= 0 : k.op === '<' ? d < 0 : d <= 0; }
  }
}

const OP_TEXT: Record<Cond['op'], string> = { '=': 'sama dengan', '<>': 'tidak sama dengan', '>': 'lebih dari', '>=': 'minimal', '<': 'kurang dari', '<=': 'maksimal', contains: 'mengandung', starts: 'diawali', ends: 'diakhiri', empty: 'kosong', filled: 'terisi' };
export const describe = (c: Ctx, conds: Cond[], join = ' dan ') => conds.map((k) => `${c.name(k.c!)} ${OP_TEXT[k.op]}${k.op === 'empty' || k.op === 'filled' ? '' : ` "${k.v}"`}`).join(join);
export const OP_LABELS = OP_TEXT;
export { colName };
