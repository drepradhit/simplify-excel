import type { Scalar } from '../xlsx/patch/types';
import { a1 } from '../xlsx/ref';
import { compare, isBlank, keyOf, numberStyle, toSerial } from '../detect/values';
import type { Ctx } from './ctx';
import { colName, test } from './ctx';
import type { Cond, Field, Issue, OutCell, OutSheet } from './types';

type Opt = { optional?: boolean; area?: boolean; when?: (i: any) => boolean };
export const numCol = (label = 'Kolom angka', match?: RegExp, o: Opt = {}): Field => ({ kind: 'col', type: 'number', label, match, ...o });
export const dateCol = (label = 'Kolom tanggal', match?: RegExp, o: Opt = {}): Field => ({ kind: 'col', type: 'date', label, match, ...o });
export const anyCol = (label = 'Kolom', match?: RegExp, o: Opt = {}): Field => ({ kind: 'col', label, match, ...o });
export const otherCol = (label: string, same?: string): Field => ({ kind: 'col', from: 'other', label, same });

export const RE = {
  total: /total|jumlah harga|omzet|omset|nilai|nominal|diterima|amount|sales|penjualan|revenue|tagihan|gaji bersih|\bthp\b|take home/i, qty: /^(jumlah|jml|qty|kuantitas|quantity|banyak|units?\b(?! kerja)|pcs)/i, price: /harga|\bhrg\b|price|tarif/i,
  group: /cabang|divisi|kelas|kategori|kota|wilayah|bagian|departemen|jenis|grup|kelompok|status|region|area|jabatan|unit kerja|department|category|product|produk|akun|vendor|supplier|pemasok|kurir|outlet|toko|customer|pelanggan|\bpic\b/i, name: /nama|name|siswa|karyawan|pelanggan|customer/i, code: /kode|id\b|sku|nik|nis|no\.?\s/i,
  /** Komponen nilai sekolah, dan kolom yang berisi nilai gabungannya. */
  score: /\b(tugas|pr|uh|ph|ulangan|kuis|quiz|uts|uas|pts|pas|sts|sas|ujian|praktik|praktek|praktikum|harian|sikap|kehadiran|proyek|projek|portofolio|presentasi|formatif|sumatif|mid|final)\s*\d*\b/i, final: /nilai\s*akhir|rata-?\s?rata|rerata|^(total\s*)?(nilai|skor|score)$/i,
  /** Kolom yang menambah dan yang mengurangi, di daftar gaji dan kartu stok. */
  plus: /^(gaji pokok|gapok|basic|upah|tunj|uang |lembur|overtime|bonus|insentif|komisi|thr|stok awal|saldo awal|masuk|penambahan)/i, minus: /^(pot|bpjs|pph|pajak|kasbon|denda|pinjaman|iuran|keluar|terpakai|retur|rusak|pengurangan)/i,
  born: /lahir|masuk|mulai|birth|join/i, due: /jatuh tempo|due|tenggat|batas|berakhir|kada?luarsa|expired?/i, start: /masuk|mulai|awal|start|datang|check\s*-?in|kirim/i, end: /pulang|selesai|akhir|keluar|\bend|check\s*-?out|sampai|terima/i, cost: /modal|beli|hpp|cost/i, sell: /jual|sell/i, phone: /\bhp\b|handphone|telp|telepon|phone|\bwa\b|whatsapp/i,
};

/** Kelompok yang hanya beda spasi, dan baris tanpa kelompok. */
export function groupIssues(c: Ctx, col: number, field: string): Issue[] {
  const keys = c.unique(col).map((x) => keyOf(x.v)), trimmed = new Set(keys.map((k) => k.replace(/[\s ]+/g, ' ').trim())), out: Issue[] = [];
  if (trimmed.size < keys.length) out.push({ level: 'warn', field, text: `Ada isi kolom ${c.name(col)} yang cuma beda spasi, jadi dihitung sebagai kelompok terpisah. Rapikan dulu lewat "Rapikan spasi berlebih".` });
  const empty = c.n - c.col(col).filled; if (empty > 0) out.push({ level: 'warn', field, text: `${empty.toLocaleString('id-ID')} baris tanpa ${c.name(col)} tidak masuk kelompok mana pun.` });
  return out;
}

/** Sheet rekap: satu baris per kelompok, lalu kolom rumus. */
export function groupSheet(c: Ctx, name: string, group: number, cols: { title: string; f: (key: string, r: number) => string; fmt?: string; total?: boolean }[]): OutSheet {
  const keys = c.unique(group), n = keys.length; const rows: OutCell[][] = [[c.header(group), ...cols.map((x) => ({ v: x.title, bold: true }))]];
  keys.forEach((k, j) => rows.push([{ v: k.v, fmt: c.fmt(k.r, group) }, ...cols.map((x) => ({ f: x.f(`$A${j + 2}`, j + 1), fmt: x.fmt }))]));
  if (cols.some((x) => x.total)) rows.push([{ v: 'Total', bold: true }, ...cols.map((x, j) => (x.total ? { f: `=SUM(${colName(j + 1)}2:${colName(j + 1)}${n + 1})`, fmt: x.fmt, bold: true } : {}))]);
  return { name, rows };
}

/** Salin baris pilihan ke sheet baru lengkap dengan headernya. */
const widthsOf = (c: Ctx, cols: number[]) => { const d = c.src.data(c.t.sheet); return d?.columnData ? cols.map((k) => Math.max(40, d.columnData[k]?.w ?? d.defaultColumnWidth ?? 64)) : undefined; };
export function rowsSheet(c: Ctx, name: string, rows: number[], cols = c.table.columns.map((x) => x.c)): OutSheet {
  return { name, widths: widthsOf(c, cols), rows: [cols.map((k) => c.copy(c.table.header, k)).map((h, j) => ({ ...h, v: h.v ?? c.name(cols[j]!) })), ...rows.map((r) => cols.map((k) => c.copy(r, k)))] };
}
/** Sheet dengan satu rumus melebar. Sel di bawahnya hanya diberi format angka. */
export function spillSheet(c: Ctx, name: string, f: string, size: number, cols = c.table.columns): OutSheet {
  return { name, widths: widthsOf(c, cols.map((k) => k.c)), rows: [cols.map((k) => c.header(k.c)), ...Array.from({ length: Math.max(1, size) }, (_, r) => cols.map((k, j) => ({ ...(r === 0 && j === 0 ? { f, spill: true } : {}), fmt: k.fmt })))] };
}
export const tableRef = (c: Ctx) => `${c.ref(c.t.r1, c.t.c1).replace(/([A-Z]+)(\d+)$/, '$$$1$$$2')}:${a1(c.t.r2, c.t.c2, '$')}`;
export const blankRow = (c: Ctx, r: number) => c.table.columns.every((k) => isBlank(c.val(r, k.c)));
export const sortRows = (c: Ctx, keys: { c: number; desc: boolean }[]) => c.rows.map((r, i) => ({ r, i })).sort((x, y) => { for (const k of keys) { const a = c.val(x.r, k.c), b = c.val(y.r, k.c); const d = compare(a, b); if (d) return isBlank(a) || isBlank(b) ? d : k.desc ? -d : d; } return x.i - y.i; }).map((x) => x.r);

/** Indeks nilai ke baris pertama yang memuatnya, setara MATCH(...,0). */
const cache = new WeakMap<Ctx, Map<string, Map<string, number[]>>>();
export function indexOf(c: Ctx, col: number, t = c.table): Map<string, number[]> {
  let m = cache.get(c); if (!m) cache.set(c, (m = new Map())); const id = `${t.sheet}|${t.r1}|${col}`; let x = m.get(id);
  if (!x) { x = new Map(); for (const r of c.rowsOf(t)) { const k = keyOf(c.val(r, col, t.sheet)); if (!k) continue; const a = x.get(k); if (a) a.push(r); else x.set(k, [r]); } m.set(id, x); }
  return x;
}
const memo = new WeakMap<Ctx, Map<string, unknown>>();
export function once<T>(c: Ctx, key: string, fn: () => T): T { let m = memo.get(c); if (!m) memo.set(c, (m = new Map())); if (!m.has(key)) m.set(key, fn()); return m.get(key) as T; }
/** Beberapa sel di satu baris. Yang bersebelahan ditulis sebagai satu rentang. */
export const span = (c: Ctx, r: number, cols: number[]) => { const k = [...cols].sort((a, b) => a - b); return k.every((x, j) => !j || x === k[j - 1]! + 1) && k.length > 1 ? `${c.at(r, k[0]!)}:${c.at(r, k.at(-1)!)}` : k.map((x) => c.at(r, x)).join(','); };
/** Ada teks yang tidak bisa dikalikan Excel. Teks seperti "94" tetap terbaca 94, tapi "izin" atau "94,5" belum tentu. */
export const hasWords = (c: Ctx, col: number) => c.rows.some((r) => { const v = c.val(r, col); return typeof v === 'string' && numberStyle(v) !== 'plain'; });
export const ifBlank = (ref: string, f: string) => `=IF(${ref}="","",${f})`;
export const text = (v: Scalar) => (v === null ? '' : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v));

/** Syarat sebagai larik 1/0 untuk FILTER. AND dan OR tidak dipakai karena keduanya melebur larik jadi satu nilai. */
export function mask(c: Ctx, conds: Cond[]): string {
  return conds.map((k) => { const R = c.X(k.c!), t = test(c, k, R), m = /^AND\((.*?),(.*)\)$/.exec(t); return m ? `${m[1]}*(${m[2]})` : `(${t})`; }).join('*');
}
/** FILTER dan SORTBY mengubah sel kosong jadi 0, jadi sel kosong diganti teks kosong dulu. */
export const fullTable = (c: Ctx) => { const T = tableRef(c); return c.table.columns.some((k) => k.filled < c.n) ? `IF(${T}="","",${T})` : T; };
/** COUNTIF menyamakan teks "12" dengan angka 12. */
export const countKey = (v: Scalar) => (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? keyOf(Number(v)) : keyOf(v));
/** COUNTIF hanya teliti 15 digit, jadi NIK dan nomor rekening yang mirip dianggap kembar. */
export const longDigits = (c: Ctx, col: number) => c.rows.some((r) => { const v = c.val(r, col); return typeof v === 'string' && /^\d{16,}$/.test(v.trim()); });
export const quartile = (sorted: number[], p: number) => { if (!sorted.length) return NaN; const k = (sorted.length - 1) * p, i = Math.floor(k); return sorted[i]! + (k - i) * ((sorted[i + 1] ?? sorted[i]!) - sorted[i]!); };
export const serialISO = (s: string) => { const [y, m, d] = s.split('-').map(Number); return toSerial(y!, m!, d!); };
/** "Total Harga", tapi kolom yang sudah bernama "Total" tidak jadi "Total". */
export const totalOf = (name: string) => (/^(total|jumlah)\b/i.test(name) ? name : `Total ${name}`);
