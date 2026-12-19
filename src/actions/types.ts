import type { Scalar } from '../xlsx/patch/types';
import type { Ctx } from './ctx';

export const CATEGORIES = {
  hitung: 'Hitung', syarat: 'Hitung dengan syarat', persen: 'Persen dan perubahan', cari: 'Cari dan cocokkan', label: 'Kondisi dan label', rapikan: 'Rapikan data',
  teks: 'Olah teks', tanggal: 'Tanggal dan waktu', urut: 'Urutkan dan saring', rekap: 'Rekap dan susun ulang', keuangan: 'Keuangan', statistik: 'Statistik',
} as const;
export type CategoryId = keyof typeof CATEGORIES;
export type MinExcel = '2007' | '2010' | '2013' | '2016' | '2019' | '2021' | '365';

export type Op = '=' | '<>' | '>' | '>=' | '<' | '<=' | 'contains' | 'starts' | 'ends' | 'empty' | 'filled';
export interface Cond { c: number | null; op: Op; v: string }
export interface Level { min: string; label: string }
export interface Pair { from: string; to: string }
export interface Weight { c: number | null; w: number | null }

interface Base { label: string; optional?: boolean; when?: (i: Input) => boolean }
export type Field =
  | (Base & { kind: 'col'; type?: 'number' | 'date' | 'text'; from?: 'other'; match?: RegExp; /** Kolom tabel lain yang biasanya bernama sama dengan kolom di isian ini. */ same?: string; /** Boleh diisi blok sel dari grid, ditulis sebagai alamat: "C5:F5". */ area?: boolean })
  | (Base & { kind: 'cols'; type?: 'number' | 'date' | 'text'; from?: 'other'; min?: number; all?: boolean })
  | (Base & { kind: 'num'; value?: number; min?: number; max?: number; int?: boolean; suffix?: string })
  | (Base & { kind: 'text'; value?: string; space?: boolean })
  | (Base & { kind: 'date'; value?: 'today' })
  | (Base & { kind: 'choice'; options: [string, string][]; value?: string })
  | (Base & { kind: 'conds' })
  | (Base & { kind: 'levels'; value: Level[] })
  | (Base & { kind: 'pairs' })
  | (Base & { kind: 'weights'; value: (c: Ctx) => Weight[] })
  | (Base & { kind: 'table' })
  | (Base & { kind: 'sheets' })
  | (Base & { kind: 'dates' })
  | (Base & { kind: 'formula'; value?: string; hint?: string })
  | (Base & { kind: 'arg'; hint?: string; value?: string });
/** Isi form. Bentuknya mengikuti kind tiap field, sudah diperiksa sebelum build dipanggil. */
export type Input = Record<string, any>;

export interface OutCell { f?: string; v?: Scalar; fmt?: string; xf?: number; bold?: boolean;
  /** v sudah dihitung; dipakai sebagai ganti hitungan mesin untuk tabel besar. */
  pre?: boolean;
  /** Rumusnya melebar ke sel lain (dynamic array). */
  spill?: boolean }
export interface OutCol {
  title: string;
  f?: (r: number, out: number) => string;
  /** Nilai yang dihitung langsung. Wajib kalau f tidak ada; kalau keduanya ada, dipakai untuk tabel besar dan mode timpa. */
  v?: (r: number) => Scalar;
  fmt?: string;
  /** Rumus memindai seluruh kolom di tiap baris, jadi pakai v untuk tabel besar. */
  heavy?: boolean;
  width?: number;
}
/** {0}, {1}, ... di dalam f diganti alamat nilai item dengan urutan itu. */
export type Item = OutCell & { label: string };
export interface OutSheet { name: string; rows: OutCell[][]; widths?: number[] }
export type Out = { kind: 'column'; columns: OutCol[] } | { kind: 'cells'; items: Item[] } | { kind: 'sheet'; sheets: OutSheet[] } | { kind: 'below'; row: OutCell[]; at: number };

export interface Fix { label: string; run: { type: 'toNumber'; c: number; style: 'id' | 'en'; sheet: string } | { type: 'toDate'; c: number; order: 'dmy' | 'mdy'; sheet: string } | { type: 'unmerge' } }
export interface Issue { level: 'error' | 'warn'; text: string; field?: string; fixes?: Fix[] }

export type OutputKind = 'column' | 'cell' | 'sheet';
export interface ActionDef {
  id: string; category: CategoryId | `fn:${string}`; label: string; keywords: string[];
  /** Kalimat isian. {nama} diganti kontrol sesuai fields. */
  sentence: string | ((i: Input) => string);
  fields: Record<string, Field>;
  output: OutputKind | ((i: Input, c: Ctx | null) => OutputKind);
  /** Ada kalau aksinya dibuat dari satu fungsi Excel. limited berisi alasan kenapa belum bisa dipakai. */
  fn?: { name: string; limited?: string; about?: string; example?: string; result?: string };
  minExcel?: MinExcel;
  /** Kolom yang boleh ditimpa dengan nilai hasil. */
  over?: string;
  /** Hasilnya nilai, bukan rumus, jadi tidak ikut berubah kalau data asal diubah. */
  values?: boolean | ((i: Input, c: Ctx) => boolean);
  validate?: (i: Input, c: Ctx) => Issue[];
  build: (i: Input, c: Ctx) => Out;
  explain: (i: Input, c: Ctx) => string;
  /** Pesan setelah preview, misalnya jumlah yang tidak ditemukan. */
  summary?: (values: Scalar[], i: Input, c: Ctx) => string | null;
}

export const action = (a: ActionDef): ActionDef => a;
