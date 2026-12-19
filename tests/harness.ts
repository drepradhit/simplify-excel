// Menjalankan satu aksi dari data mentah sampai hasil hitung mesin, dalam mode Excel lama dan baru.
import { expect } from 'vitest';
import { FormulaDataModel } from '@univerjs/engine-formula';
import { detectTable, type SheetData, type Source, type Table } from '../src/detect/table';
import { Ctx } from '../src/actions/ctx';
import { check, defaults, missing, plan, type Dest, type Plan } from '../src/actions/run';
import type { ActionDef, Field, Input, Issue } from '../src/actions/types';
import type { Patch, Scalar } from '../src/xlsx/patch/types';
import { colIndex } from '../src/xlsx/ref';
import { createEngine } from './engine';

export type Cell = Scalar | { v?: Scalar; f?: string; fmt?: string };
export type Rows = Cell[][];
/** Tanggal untuk data tes: d('2026-03-01') */
export const d = (iso: string, fmt = 'dd/mm/yyyy') => ({ v: Date.parse(`${iso}T00:00:00Z`) / 864e5 + 25569, fmt });
export const t = (hm: string) => { const [h, m] = hm.split(':').map(Number); return { v: (h! * 60 + m!) / 1440, fmt: 'hh:mm' }; };

const cell = (x: Cell) => {
  const o = x !== null && typeof x === 'object' ? x : { v: x }; if (o.v === null && !o.f) return null;
  const v = o.v; return { ...(v === undefined || v === null ? {} : { v: typeof v === 'boolean' ? +v : v, t: typeof v === 'number' ? 2 : typeof v === 'boolean' ? 3 : 1 }), ...(o.f ? { f: o.f } : {}), ...(o.fmt ? { s: { n: { pattern: o.fmt } } } : {}) };
};
export function source(sheets: Record<string, Rows>): Source {
  const data = Object.fromEntries(Object.entries(sheets).map(([name, rows]) => [name, { name, rowCount: rows.length + 20, columnCount: 30, cellData: Object.fromEntries(rows.map((row, r) => [r, Object.fromEntries(row.map((x, c) => [c, cell(x)]).filter((x) => x[1]))]).filter((x) => Object.keys(x[1] as object).length)) } satisfies SheetData]));
  return { sheets: () => Object.keys(data), data: (n) => data[n], style: (s) => (s && typeof s === 'object' ? s : {}) };
}

/** Hitung semua rumus patch dengan mesin Univer dan kembalikan pembaca nilai. */
export async function calculate(src: Source, patches: Patch[]) {
  const ids = new Map<string, string>(), sheets: Record<string, any> = {};
  const add = (name: string, cells: any) => { const id = `s${ids.size}`; ids.set(name, id); sheets[id] = { id, name, rowCount: 12000, columnCount: 400, cellData: cells }; };
  for (const n of src.sheets()) add(n, structuredClone(src.data(n)!.cellData ?? {}));
  for (const p of patches) if (p.type === 'addSheet') add(p.name, {});
  for (const p of patches) if (p.type === 'setCell') (sheets[ids.get(p.sheet)!].cellData[p.r] ??= {})[p.c] = { ...(p.v === null || p.v === undefined ? {} : { v: typeof p.v === 'boolean' ? +p.v : p.v, t: typeof p.v === 'number' ? 2 : typeof p.v === 'boolean' ? 3 : 1 }), ...(p.f && !p.precomputed ? { f: p.f, v: undefined, t: undefined } : {}) };
  const E = createEngine({ id: 'b', sheetOrder: [...ids.values()], sheets }), F = E.api.getFormula();
  if (patches.some((p) => p.type === 'setCell' && p.f && !p.precomputed)) { const done = F.onCalculationResultApplied(60000); F.executeCalculation(); await done; }
  const arrays = (E.univer.__getInjector().get(FormulaDataModel) as any).getArrayFormulaCellData()?.b ?? {}, snap = E.book.save();
  const get = (sheet: string, r: number, c: number): Scalar => { const id = ids.get(sheet)!, x = snap.sheets[id]?.cellData?.[r]?.[c] as any, a = arrays[id]?.[r]?.[c]; const y = a?.v !== undefined && (x?.v === undefined || x?.v === null) ? a : x; const rich = y?.p?.body?.dataStream; if (rich && (y.v === undefined || y.v === null)) return String(rich).replace(/\r\n$/, ''); return y?.v === undefined || y.v === null ? null : y.t === 3 ? +y.v === 1 || y.v === true : y.v; };
  return { get, dispose: () => E.univer.dispose() };
}

export interface Run { table: Table; plan: Plan; issues: Issue[]; out: Scalar[][]; sheets: Record<string, Scalar[][]>; explain: string; summary: string | null; ctx: Ctx; input: Input }
export interface Options { excel?: 'old' | 'new'; other?: string; dest?: Dest; today?: string }
const tidy = (v: Scalar): Scalar => (v === null ? '' : typeof v === 'number' ? +v.toPrecision(10) : v);

export function setup(a: ActionDef, sheets: Record<string, Rows>, input: Input, o: Options = {}) {
  const src = source(sheets), names = Object.keys(sheets), table = detectTable(src, names[0]!)!, other = o.other || names[1] ? detectTable(src, o.other ?? names[1]!) : null;
  const ctx = new Ctx(src, table, other, o.excel ?? 'old', o.today ? new Date(`${o.today}T00:00:00Z`) : new Date());
  // Di tes, kolom ditulis dengan namanya
  const col = (f: Field, x: any) => { if (typeof x !== 'string' || x.includes(':')) return x; const T = 'from' in f && f.from === 'other' ? other! : table, k = T.columns.find((q) => q.name === x || q.label === x); return k ? k.c : colIndex(x); };
  const i = { ...defaults(a, ctx) };
  for (const [k, v] of Object.entries(input)) { const f = a.fields[k]!; i[k] = f.kind === 'col' ? col(f, v) : f.kind === 'cols' ? (v as any[]).map((x) => col(f, x)) : f.kind === 'conds' ? (v as any[]).map((x) => ({ v: '', ...x, c: col(f, x.c) })) : v; }
  return { ctx, input: i, issues: check(a, i, ctx) };
}

export async function run(a: ActionDef, sheets: Record<string, Rows>, input: Input, o: Options = {}): Promise<Run> {
  const { ctx, input: i, issues } = setup(a, sheets, input, o);
  expect(missing(a, i), 'isian yang belum lengkap').toEqual([]);
  expect(issues.filter((x) => x.level === 'error').map((x) => x.text), 'masalah yang menghentikan').toEqual([]);
  const P = plan(a, i, ctx, o.dest), calc = await calculate(ctx.src, P.patches), read: Record<string, Scalar[][]> = {};
  for (const m of P.marks) read[m.sheet] = Array.from({ length: m.r2 - m.r1 + 1 }, (_, r) => Array.from({ length: m.c2 - m.c1 + 1 }, (_, c) => tidy(calc.get(m.sheet, m.r1 + r, m.c1 + c))));
  // Nilai yang dihitung aplikasi untuk tabel besar harus sama dengan hasil mesin
  const built = a.build(i, ctx);
  if (built.kind === 'column' && o.dest?.type !== 'over') { const m = P.marks[0]!; built.columns.forEach((k, j) => { if (k.f && k.v) ctx.rows.forEach((r) => expect(tidy(calc.get(m.sheet, r, m.c1 + j)), `nilai aplikasi dan mesin di baris ${r + 1}`).toEqual(tidy(k.v!(r)))); }); }
  calc.dispose();
  const values = Object.values(read)[0]!.slice(1).flat(); const explain = a.explain(i, ctx);
  expect(explain.length).toBeGreaterThan(10); expect(explain).not.toMatch(/undefined|null|NaN|—/);
  for (const x of issues) expect(x.text).not.toMatch(/undefined|null|NaN|—/);
  return { table: ctx.table, plan: P, issues, out: Object.values(read)[0]!, sheets: read, explain, summary: a.summary?.(values, i, ctx) ?? null, ctx, input: i };
}

/** Jalankan di mode Excel lama dan baru; keduanya harus memberi hasil yang sama. */
export async function both(a: ActionDef, sheets: Record<string, Rows>, input: Input, want: Scalar[][], o: Options = {}): Promise<Run> {
  const old = await run(a, sheets, input, { ...o, excel: 'old' }), neu = await run(a, sheets, input, { ...o, excel: 'new' });
  expect(old.out, 'Excel lama').toEqual(want); expect(neu.out, 'Excel baru').toEqual(want);
  return old;
}
export const errors = (a: ActionDef, sheets: Record<string, Rows>, input: Input, o: Options = {}) => setup(a, sheets, input, o).issues.filter((x) => x.level === 'error').map((x) => x.text);
export const warns = (a: ActionDef, sheets: Record<string, Rows>, input: Input, o: Options = {}) => setup(a, sheets, input, o).issues.filter((x) => x.level === 'warn').map((x) => x.text);
