import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { IFunctionService } from '@univerjs/engine-formula';
import { calculate, d, setup, type Cell, type Rows } from '../../tests/harness';
import { createEngine } from '../../tests/engine';
import { missing, plan } from '../actions/run';
import { splitArgs } from '../xlsx/formula';
import type { Input } from '../actions/types';
import { FUNCTION_ACTIONS, SPECS, SPILL, formula, type Spec } from '.';

// Mesin memuat gambar IMAGE() lewat browser, yang tidak ada di sini
(globalThis as any).Image = class {};

/** Data untuk contoh yang merujuk sel. Baris pertama selalu judul, seperti tabel user. */
const col = (...rows: Cell[][]): Rows => [['A', 'B', 'C', 'D'], ...rows];
const PROPERTY = col([100000, 7000], [200000, 14000], [300000, 21000], [400000, 28000]);
const TREES: Rows = [
  ['Pohon', 'Tinggi', 'Umur', 'Hasil', 'Laba', null, 'Pohon', 'Pohon', 'Tinggi', 'Pohon'],
  ['Apel', 18, 20, 14, 105, null, 'Apel', 'Apel', '>10', 'Ceri'], ['Pir', 12, 12, 10, 96, null, 'Pir'], ['Ceri', 13, 14, 9, 105], ['Apel', 14, 15, 10, 75], ['Pir', 9, 8, 8, 77], ['Apel', 8, 9, 6, 45],
];
const GRADES = col([89, 1], [93, 2], [96, 2], [85, 3], [91, 1], [88, 1]);
const DATA: Record<string, Rows> = {
  AGGREGATE: [['Angka'], [82], [72], [65], [30], [95], [{ f: '=1/0' }], [63], [31], [53], [96]], SUBTOTAL: col([120], [10], [150], [23]), SUMIF: PROPERTY, AVERAGEIF: col([100000, 7000], [200000, 14000], [300000, 21000], [400000, 28000]),
  SUMIFS: [['Jumlah', 'Produk', 'Penjual'], [5, 'Apples', 'Tom'], [4, 'Apples', 'Sarah'], [15, 'Artichokes', 'Tom'], [3, 'Artichokes', 'Sarah'], [22, 'Bananas', 'Tom'], [12, 'Bananas', 'Sarah'], [10, 'Carrots', 'Tom'], [33, 'Carrots', 'Sarah']],
  AVERAGEIFS: col(['a', 75], ['b', 94], ['c', 'x'], ['d', 65]), AVERAGEA: col([10], [7], [9], [2], ['tidak ada']), COUNT: col(['x'], [39790], [null], [19], [22.24], [true], ['y']), COUNTA: col(['x'], [39790], [null], [19], [true]),
  COUNTBLANK: col([1, null], [null, 2], [null, null]), COUNTIF: col(['apples'], ['oranges'], ['peaches'], ['apples']), COUNTIFS: col([1], [2], [3], [4], [5], [6]), MAXA: col([0], [0.2], [0.5], [0.4], [true]), MINA: col([false], [0.2], [0.5], [0.4], [0.8]),
  MAXIFS: GRADES, MINIFS: GRADES, 'RANK.AVG': col(['a', 89], ['b', 88], ['c', 92], ['d', 101], ['e', 94], ['f', 97], ['g', 95]), 'RANK.EQ': col([7], [3.5], [3.5], [1], [2]), RANK: col([7], [3.5], [3.5], [1], [2]),
  FORMULATEXT: col([{ f: '=B2*2' }, 5]), ISFORMULA: col([{ f: '=B2*2' }, 5]), HLOOKUP: [['Axles', 'Bearings', 'Bolts'], [4, 4, 9], [5, 7, 10], [6, 8, 11]], INDIRECT: [['a', 'b'], [1, 1.333], [2, 45], [3, 10]], OFFSET: [['a', 'b'], [1, 1.333], [2, 45], [3, 10]],
  VLOOKUP: col([101, 'Davis', 'Sara'], [102, 'Fortana', 'Olivier'], [103, 'Leal', 'Karina']), ISBLANK: [[null, 'x'], [1, 2]], ...Object.fromEntries(['DAVERAGE', 'DCOUNT', 'DCOUNTA', 'DGET', 'DMAX', 'DMIN', 'DPRODUCT', 'DSTDEV', 'DSTDEVP', 'DSUM', 'DVAR', 'DVARP'].map((n) => [n, TREES])),
};
const BASE = col([10, 1.333], [2, 45], [3, 10]);

/** Contoh ditulis sebagai rumus, lalu dimasukkan ke form seperti yang diketik user Indonesia. */
function fill(s: Spec): Input {
  if (s.params[0]?.kind === 'x') return {};
  const body = s.example.slice(s.name.length + 2), args = splitArgs(body, 0).map((a) => a.trim()); const out: Input = {};
  const typed = (a: string) => (/^-?\d+\.\d+$/.test(a) ? a.replace('.', ',') : a.replace(/^"(<=|>=|<>|<|>|=)(.+)"$/, '$1$2'));
  s.params.forEach((p, i) => { out[p.key] = p.many ? args.slice(i).map(typed).join(';') : p.options ? (args[i] ?? p.options[0]![0]) : typed(args[i] ?? ''); if (p.options) expect(p.options.map((o) => o[0]), `${s.name}: pilihan ${p.label}`).toContain(out[p.key]); });
  return out;
}
const nums = (z: string) => (z.match(/[-+]?(\d+\.?\d*(e[-+]?\d+)?)|[-+](?=i)/gi) ?? []).map((x) => (x === '+' || x === '-' ? +`${x}1` : +x));
function same(got: unknown, want: string, name: string) {
  if (want === '~""') return expect(got, name).toBe('');
  if (want === '~') return expect(got, name).toEqual(expect.any(Number));
  if (want === 'TRUE' || want === 'FALSE') return expect(got === true || got === 1 ? 'TRUE' : got === false || got === 0 ? 'FALSE' : got, name).toBe(want);
  // Spasi di belakang hasil DOLLAR tidak terlihat di dokumentasi, jadi tidak dibandingkan
  if (want[0] === '"') { const t = want.slice(1, -1).replace(/""/g, '"'); if (!/^IM/.test(name) || !/i$/.test(t)) return expect(name === 'DOLLAR' ? String(got).trimEnd() : got, name).toBe(t); const a = nums(String(got)), b = nums(t); expect(a.length, `${name}: ${got}`).toBe(b.length); b.forEach((x, i) => expect(Math.abs(a[i]! - x), `${name}: ${got} dan ${t}`).toBeLessThan(1e-9)); return; }
  if (want[0] === '#') return expect(got, name).toBe(want);
  // Dokumentasi menulis hasil yang sudah dibulatkan, jadi dibandingkan sampai angka terakhir yang ditulis
  const n = /\.(\d+)/.exec(want)?.[1]?.length ?? 0; expect(typeof got, `${name}: ${got}`).toBe('number'); expect(Math.abs((got as number) - +want), `${name}: ${got}, acuan ${want}`).toBeLessThanOrEqual(0.51 * 10 ** -n + Math.abs(+want) * 1e-12);
}

describe('contoh tiap fungsi dihitung lewat form', () => {
  test.each(SPECS.map((s) => [s.name, s] as const))('%s', async (name, s) => {
    const a = FUNCTION_ACTIONS.find((x) => x.fn!.name === name)!, rows = DATA[name] ?? BASE, { ctx, input, issues } = setup(a, { Data: rows }, fill(s), { excel: 'new' });
    expect(missing(a, input), 'isian kosong').toEqual([]); expect(issues.filter((x) => x.level === 'error').map((x) => x.text)).toEqual([]);
    const P = plan(a, input, ctx), m = P.marks[0]!, calc = await calculate(ctx.src, P.patches);
    const at = P.patches.find((p) => p.type === 'setCell' && p.f)!; if (at.type !== 'setCell') throw new Error(); const got = calc.get(m.sheet, at.r, at.c); calc.dispose(); same(got, s.expected, name);
  });
});

describe('isian berupa kolom memberi hasil yang sama', () => {
  const perRow = SPECS.filter((s) => s.params.some((p) => p.kind === 's' && !p.many) && s.params[0]!.kind !== 'x' && !DATA[s.name] && !SPILL.has(s.name) && !/^[~#]/.test(s.expected) && !/^[A-Z0-9.]+\([^"]*\b[A-Z]{1,2}\d+\b/.test(s.example.slice(1)));
  test.each(perRow.map((s) => [s.name, s] as const))('%s', async (name, s) => {
    const a = FUNCTION_ACTIONS.find((x) => x.fn!.name === name)!, args = splitArgs(s.example.slice(name.length + 2), 0).map((x) => x.trim()), input = fill(s), heads: string[] = [], cells: Cell[] = [];
    s.params.forEach((p, i) => { const x = args[i]; if (p.kind !== 's' || p.many || !x) return; heads.push(`Isi ${i}`); cells.push(/^-?[\d.]+$/.test(x) ? +x : /^"(?:[^"]|"")*"$/.test(x) ? x.slice(1, -1).replace(/""/g, '"') : x === 'TRUE' ? true : { f: `=${x}` }); input[p.key] = `[Isi ${i}]`; });
    if (!heads.length) return;
    const { ctx, input: filled } = setup(a, { Data: [heads, cells, cells] }, input, { excel: 'new' }); 
    const P = plan(a, filled, ctx), m = P.marks[0]!, calc = await calculate(ctx.src, P.patches), got = calc.get('Data', 2, m.c1); calc.dispose(); same(got, s.expected, name);
  });
});

test('daftar fungsi sama dengan docs/FORMULAS.md', () => {
  const md = readFileSync('docs/FORMULAS.md', 'utf8'), names = (from: string, to?: string) => new Set(md.slice(md.indexOf(from), to ? md.indexOf(to) : undefined).split('\n').filter((l) => /^([A-Z][A-Z0-9.]*)(, [A-Z][A-Z0-9.]*)+$/.test(l) || /^\| [A-Z.]+ \|/.test(l)).flatMap((l) => l.match(/[A-Z][A-Z0-9.]*/g)!.slice(0, l[0] === '|' ? 1 : undefined)));
  expect([...SPECS.map((s) => s.name)].sort()).toEqual([...names('### Matematika', '### Terbatas')].sort());
  expect(FUNCTION_ACTIONS.filter((a) => a.fn!.limited).map((a) => a.fn!.name).sort()).toEqual([...names('### Terbatas')].sort());
});
test('isian form cocok dengan batas argumen mesin', () => {
  const e = createEngine({ id: 'b', sheetOrder: ['s'], sheets: { s: { id: 's', name: 'S' } } }), ex = (e.univer.__getInjector().get(IFunctionService) as any).getExecutors() as Map<string, { minParams: number; maxParams: number }>;
  for (const s of SPECS) { if (s.params[0]?.kind === 'x') continue; const x = ex.get(s.name)!; expect(x, s.name).toBeDefined(); const need = s.params.filter((p) => !p.optional && !p.options).length, max = s.params.length; expect(need, `${s.name}: minimal`).toBeLessThanOrEqual(x.minParams); expect(s.params.filter((p) => !p.optional).length, `${s.name}: wajib`).toBeGreaterThanOrEqual(x.minParams); if (x.maxParams > 0) expect(max, `${s.name}: maksimal`).toBeLessThanOrEqual(x.maxParams); }
  e.univer.dispose();
});

describe('isian bebas menjadi rumus', () => {
  const sheets = { 'Data Saya': [['Nama', 'Nilai', 'Tanggal lahir'], ['Budi', 80, d('2000-01-02')], ['Ani', 60, d('2001-03-04')]] as Rows };
  const make = (name: string, input: Input) => { const s = SPECS.find((x) => x.name === name)!, a = FUNCTION_ACTIONS.find((x) => x.fn!.name === name)!, { ctx, input: i, issues } = setup(a, sheets, input); return { f: () => formula(s, i, ctx, 1).f, errors: issues.filter((x) => x.level === 'error').map((x) => x.text), warns: issues.filter((x) => x.level === 'warn').map((x) => x.text), out: a.build.bind(a, i, ctx) }; };
  test.each([
    ['SUM', { p1: '[Nilai]' }, '=SUM($B$2:$B$3)'], ['SUM', { p1: '[Nilai];10;1.000,5' }, '=SUM($B$2:$B$3,10,1000.5)'], ['ROUND', { p1: '[Nilai]', p2: '0' }, '=ROUND(B2,0)'], ['ROUND', { p1: '[nilai]*1,11', p2: '2' }, '=ROUND(B2*1.11,2)'],
    ['IF', { p1: '[Nilai]>=75', p2: 'Lulus', p3: 'Tidak lulus' }, '=IF(B2>=75,"Lulus","Tidak lulus")'], ['COUNTIF', { p1: '[Nilai]', p2: '>70' }, '=COUNTIF($B$2:$B$3,">70")'], ['COUNTIF', { p1: '[Nama]', p2: 'Budi' }, '=COUNTIF($A$2:$A$3,"Budi")'], ['COUNTIF', { p1: '[Nilai]', p2: '>=$D$1' }, '=COUNTIF($B$2:$B$3,">="&$D$1)'],
    ['PMT', { p1: '8%/12', p2: '10', p3: '-10.000.000' }, '=PMT(8%/12,10,-10000000,,0)'], ['YEAR', { p1: '17/08/1945' }, '=YEAR(DATE(1945,8,17))'], ['CONCATENATE', { p1: '[Nama]; ;x' }, '=CONCATENATE(A2,"x")'], ['CONCATENATE', { p1: '[Nama];" ";[Tanggal lahir]' }, '=CONCATENATE(A2," ",C2)'],
    ['LEFT', { p1: 'kata "aneh"' }, '=LEFT("kata ""aneh""")'], ['IF', { p1: 'AND([Nilai]>1;[Nilai]<9,5)', p2: 'ya' }, '=IF(AND(B2>1,B2<9.5),"ya")'], ['UNIQUE', { p1: '[Nama]' }, "=UNIQUE('Data Saya'!$A$2:$A$3,FALSE,FALSE)"], ['ABS', { p1: '-0.125' }, '=ABS(-0.125)'],
  ] as [string, Input, string][])('%s %j', (name, input, want) => expect(make(name, input).f()).toBe(want));
  test('kolom tidak dikenal, kurung, dan fungsi melebar', () => {
    expect(make('SUM', { p1: '[Salah]' }).errors).toEqual(['Tidak ada kolom bernama "Salah" di tabel ini.']); expect(make('SUM', { p1: 'ABS((2)' }).errors).toEqual([expect.stringContaining('kurung')]);
    expect(make('TEXTSPLIT', { p1: '[Nama]', p2: 'u' }).errors[0]).toContain('satu sel'); expect(make('SUM', { p1: '1;2' }).errors).toEqual([]);
  });
  test('versi Excel lama diberi peringatan', () => { expect(make('XLOOKUP', { p1: 'Budi', p2: '[Nama]', p3: '[Nilai]' }).warns[0]).toContain('Excel 2021'); expect(make('SUM', { p1: '[Nilai]' }).warns).toEqual([]); });
  test('kolom jadi hasil per baris, nilai tunggal jadi satu sel', () => { expect(make('ROUND', { p1: '[Nilai]', p2: '0' }).out().kind).toBe('column'); expect(make('SUM', { p1: '[Nilai]' }).out().kind).toBe('cells'); expect(make('UNIQUE', { p1: '[Nama]' }).out().kind).toBe('sheet'); });
});
