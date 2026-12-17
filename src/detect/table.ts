import type { ICellData, IStyleData } from '@univerjs/core';
import type { Scalar } from '../xlsx/patch/types';
import type { TableInfo } from '../xlsx/read/convert';
import { colName, type Rect } from '../xlsx/ref';
import { dateParts, isBlank, isDateFormat, numberStyle, type DateOrder, type NumStyle } from './values';

export interface SheetData { name?: string; rowCount?: number; columnCount?: number; cellData?: Record<number, Record<number, ICellData | null> | undefined> | any; mergeData?: { startRow: number; endRow: number; startColumn: number; endColumn: number }[]; rowData?: any; columnData?: any; defaultColumnWidth?: number; hidden?: number }
export interface Source {
  sheets(): string[];
  data(name: string): SheetData | undefined;
  style(s: ICellData['s']): IStyleData;
  tables?(name: string): TableInfo[];
}

export type ColType = 'number' | 'date' | 'text' | 'bool' | 'empty';
export interface Column { c: number; name: string; label: string; type: ColType; filled: number; textNumbers: number; numStyle: NumStyle; textDates: number; dateOrder: DateOrder; samples: string[]; fmt?: string; xf: number }
export interface Table { sheet: string; header: number; r1: number; r2: number; c1: number; c2: number; columns: Column[]; totals: number; merged: boolean; manual: boolean }

export const scalar = (x: ICellData | null | undefined): Scalar => (x?.v === undefined || x?.v === null ? null : x.t === 3 ? x.v === true || +x.v === 1 : x.v);
export const xfIndex = (s: ICellData['s']): number => (typeof s === 'string' ? +(/^x(\d+)/.exec(s)?.[1] ?? 0) : 0);

const TOTAL = /^\s*(grand\s*|sub\s*)?(total|jumlah|rata-?\s?rata|rerata|average|sum)\b/i;
const TOTAL_ONLY = /^\s*(grand\s*|sub\s*)?(total|jumlah|rata-?\s?rata|average)\s*:?\s*$/i;
const at = (d: SheetData, r: number, c: number): ICellData | null | undefined => d.cellData?.[r]?.[c];
const filled = (d: SheetData, r: number, c: number) => !isBlank(scalar(at(d, r, c))) || !!at(d, r, c)?.f;

function usedCols(d: SheetData, r: number): number[] {
  const row = d.cellData?.[r];
  return row ? Object.keys(row).map(Number).filter((c) => filled(d, r, c)).sort((a, b) => a - b) : [];
}

export interface Override { header?: number; last?: number; c1?: number; c2?: number }

/** Tebak baris header dan batas tabel. null kalau sheet tidak punya isi yang bisa dibaca sebagai tabel. */
export function detectTable(src: Source, sheet: string, o: Override = {}): Table | null {
  const d = src.data(sheet);
  if (!d?.cellData) return null;
  const rows = Object.keys(d.cellData).map(Number).sort((a, b) => a - b);
  const last = rows.findLast((r) => usedCols(d, r).length) ?? -1;
  if (last < 0) return null;
  const known = o.header === undefined ? src.tables?.(sheet).find((t) => t.header) : undefined;
  let header: number, c1: number, c2: number;
  if (known) {
    ({ r1: header, c1, c2 } = known.ref);
    while (filled(d, header, c2 + 1)) c2++;
  }
  else {
    header = o.header ?? guessHeader(d, rows);
    const run = headerRun(d, header);
    if (!run) return null;
    [c1, c2] = run;
  }
  c1 = o.c1 ?? c1;
  c2 = Math.max(c1, o.c2 ?? c2);
  let r2 = o.last ?? (known ? known.ref.r2 - (known.total ? 1 : 0) : header);
  if (o.last === undefined && !known) for (let r = header + 1; r <= last; r++) { if (!rowHas(d, r, c1, c2)) { if (!rowHas(d, r + 1, c1, c2) || r + 1 > last) break; continue; } r2 = r; }
  let totals = known?.total ? 1 : 0;
  if (o.last === undefined && !known) while (r2 > header + 1 && isTotalRow(d, r2, c1, c2, header)) { r2--; totals++; }
  while (r2 > header && !rowHas(d, r2, c1, c2)) r2--;
  const merged = (d.mergeData ?? []).some((m) => m.endRow > header && m.startRow <= r2 && m.endColumn >= c1 && m.startColumn <= c2);
  const t: Table = { sheet, header, r1: header + 1, r2, c1, c2, columns: [], totals, merged, manual: Object.keys(o).length > 0 };
  t.columns = readColumns(src, d, t);
  return t;
}

const rowHas = (d: SheetData, r: number, c1: number, c2: number) => { for (let c = c1; c <= c2; c++) if (filled(d, r, c)) return true; return false; };

function guessHeader(d: SheetData, rows: number[]): number {
  const cand = rows.filter((r) => usedCols(d, r).length).slice(0, 30);
  let best = cand[0]!, score = -Infinity;
  let widest = 0;
  for (const r of cand) {
    const cols = usedCols(d, r), vals = cols.map((c) => scalar(at(d, r, c)));
    const text = vals.filter((v) => typeof v === 'string' && numberStyle(v) === null && !dateParts(v)).length;
    const next = usedCols(d, r + 1).length;
    const uniq = new Set(vals.map((v) => String(v).toLowerCase())).size;
    const kinds = cols.filter((c) => typeof scalar(at(d, r, c)) === 'string' && typeof scalar(at(d, r + 1, c)) === 'number').length;
    const s = text * 2 + Math.min(next, cols.length) + kinds * 2 - (cols.length - text) * 3 - (vals.length - uniq) * 2 - (next === 0 ? 6 : 0) - (cols.length === 1 ? 4 : 0) - cand.indexOf(r) * 0.5 - (cols.length <= widest ? 5 : 0);
    // Judul laporan di atas header lebih sempit dari headernya. Baris yang tidak lebih lebar dari pendahulunya hampir pasti isi.
    widest = Math.max(widest, cols.length);
    if (s > score) { score = s; best = r; }
  }
  return best;
}

/** Rentetan kolom berheader. Header kosong di tengah tetap ikut kalau di bawahnya ada isi. */
function headerRun(d: SheetData, r: number): [number, number] | null {
  const cols = usedCols(d, r);
  const body = new Set<number>(); for (let k = r; k <= r + 20; k++) usedCols(d, k).forEach((c) => body.add(c));
  if (!body.size) return null;
  let start = cols[0] ?? Math.min(...body);
  while (body.has(start - 1)) start--;
  let end = start; while (body.has(end + 1)) end++;
  return [start, end];
}

function isTotalRow(d: SheetData, r: number, c1: number, c2: number, header: number): boolean {
  let label = false, only = false, sums = 0, cells = 0;
  for (let c = c1; c <= c2; c++) {
    const x = at(d, r, c), v = scalar(x);
    if (isBlank(v) && !x?.f) continue;
    cells++;
    if (typeof v === 'string' && TOTAL.test(v)) { label = true; if (TOTAL_ONLY.test(v)) only = true; }
    const m = x?.f && /^=\s*(SUM|SUBTOTAL|AVERAGE|AGGREGATE)\(.*?\$?[A-Z]+\$?(\d+):\$?[A-Z]+\$?(\d+)/i.exec(x.f);
    if (m && +m[2]! - 1 <= header + 2 && +m[3]! - 1 >= r - 2 && +m[3]! - 1 < r) sums++;
  }
  return sums > 0 || only || (label && cells < c2 - c1 + 1);
}

function readColumns(src: Source, d: SheetData, t: Table): Column[] {
  const out: Column[] = [], seen = new Map<string, number>(), formats = new Map<ICellData['s'], string | undefined>();
  const format = (s: ICellData['s']) => { if (!formats.has(s)) formats.set(s, src.style(s).n?.pattern); return formats.get(s); };
  for (let c = t.c1; c <= t.c2; c++) {
    const raw = scalar(at(d, t.header, c)), name = isBlank(raw) ? '' : String(raw).replace(/\s+/g, ' ').trim();
    let num = 0, date = 0, text = 0, bool = 0, tn = 0, td = 0, fmt: string | undefined, xf = 0;
    const styles = { id: 0, en: 0, ambiguous: 0 }, orders = { dmy: 0, mdy: 0, ymd: 0, ambiguous: 0 }, samples: string[] = []; let prev: Scalar = null;
    for (let r = t.r1; r <= t.r2; r++) {
      const x = at(d, r, c), v = scalar(x);
      if (v === null || isBlank(v)) continue;
      const f = format(x!.s);
      if (!num && !date && !text && !bool) { fmt = f; xf = xfIndex(x!.s); }
      if (typeof v === 'number') { if (isDateFormat(f)) date++; else num++; }
      else if (typeof v === 'boolean') bool++;
      else {
        text++;
        const s = numberStyle(v);
        if (s) { tn++; if (s !== 'plain') styles[s]++; } else { const p = dateParts(v); if (p) { td++; orders[p.order]++; } }
      }
      if (samples.length < 2 && v !== prev) { const shown = display(v, f); if (!samples.includes(shown)) samples.push(shown); prev = v; }
    }
    const n = num + date + text + bool, key = name.toLowerCase();
    seen.set(key, (seen.get(key) ?? 0) + 1);
    const type: ColType = !n ? 'empty' : date >= Math.max(num, 1) && date + td >= n / 2 ? 'date' : num + tn > n / 2 ? 'number' : td > n / 2 ? 'date' : bool > n / 2 ? 'bool' : 'text';
    out.push({ c, name, label: name, type, filled: n, textNumbers: type === 'number' ? tn : 0, numStyle: styles.id && styles.en ? 'ambiguous' : styles.id ? 'id' : styles.en ? 'en' : styles.ambiguous ? 'ambiguous' : 'en', textDates: type === 'date' ? td : 0, dateOrder: orders.dmy && orders.mdy ? 'ambiguous' : orders.mdy ? 'mdy' : orders.dmy ? 'dmy' : orders.ambiguous ? 'ambiguous' : 'ymd', samples, fmt, xf });
  }
  for (const k of out) if (!k.name) k.label = `Kolom ${colName(k.c)}`; else if (seen.get(k.name.toLowerCase())! > 1) k.label = `${k.name} (kolom ${colName(k.c)})`;
  return out;
}

const local = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
export function display(v: Scalar, fmt?: string): string {
  if (typeof v === 'number') {
    if (isDateFormat(fmt)) { const x = new Date(Math.round((v - 25569) * 864e5)); const p = (n: number) => String(n).padStart(2, '0'); const day = `${p(x.getUTCDate())}/${p(x.getUTCMonth() + 1)}/${x.getUTCFullYear()}`, time = `${p(x.getUTCHours())}:${p(x.getUTCMinutes())}`; return v < 1 ? time : v % 1 ? `${day} ${time}` : day; }
    if (fmt?.includes('%')) return `${+(v * 100).toFixed(2)}%`.replace('.', ',');
    return local.format(v);
  }
  return typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v ?? '').slice(0, 40);
}

export const tableRect = (t: Table): Rect => ({ r1: t.header, c1: t.c1, r2: t.r2, c2: t.c2 });
