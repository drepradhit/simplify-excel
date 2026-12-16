// Tiap fungsi Excel menjadi satu ActionDef. Data per baris: NAMA|versi|judul|kegunaan|isian|contoh|hasil contoh
import { UserError, type Ctx } from '../actions/ctx';
import type { ActionDef, Field, Input, Issue, MinExcel } from '../actions/types';
import type { Scalar } from '../xlsx/patch/types';
import { isErr } from '../detect/values';
import { blank, buildArg, checkSyntax, splitTop, type Built, type Kind } from './args';
import math from './data/math';
import stat from './data/stat';
import logic from './data/logic';
import lookup from './data/lookup';
import text from './data/text';
import date from './data/date';
import finance from './data/finance';
import info from './data/info';
import engineering from './data/engineering';
import database from './data/database';
import web from './data/web';
import compat from './data/compat';
import limited from './data/limited';

export const FUNCTION_GROUPS = [
  { id: 'fn:math', label: 'Matematika', data: math }, { id: 'fn:stat', label: 'Statistik', data: stat }, { id: 'fn:logic', label: 'Logika', data: logic },
  { id: 'fn:lookup', label: 'Pencarian dan referensi', data: lookup }, { id: 'fn:text', label: 'Teks', data: text }, { id: 'fn:date', label: 'Tanggal dan waktu', data: date },
  { id: 'fn:finance', label: 'Keuangan', data: finance }, { id: 'fn:info', label: 'Informasi sel', data: info }, { id: 'fn:engineering', label: 'Teknik', data: engineering },
  { id: 'fn:database', label: 'Database', data: database }, { id: 'fn:web', label: 'Web', data: web }, { id: 'fn:compat', label: 'Versi lama, untuk file lama', data: compat },
];
export interface Param { key: string; label: string; kind: Kind | 'o'; optional: boolean; many: boolean; /** Hasil memakai format angka kolom ini. */ inherit: boolean; options?: [string, string][] }
export interface Spec { name: string; since: string; title: string; use: string; params: Param[]; example: string; expected: string }

const set = (s: string) => new Set(s.split(' '));
/** Hasilnya bisa lebih dari satu sel, jadi ditaruh di sheet baru supaya tidak menabrak isi lain. */
export const SPILL = set('LET LAMBDA REDUCE SEQUENCE RANDARRAY MUNIT MMULT MINVERSE TRANSPOSE FREQUENCY LINEST LOGEST TREND GROWTH MODE.MULT FILTER SORT SORTBY UNIQUE TAKE DROP EXPAND CHOOSECOLS CHOOSEROWS HSTACK VSTACK TOCOL TOROW WRAPCOLS WRAPROWS TEXTSPLIT GROUPBY BYROW BYCOL MAP SCAN MAKEARRAY');
const FORMATS: [string, Set<string>][] = [
  ['dd/mm/yyyy', set('DATE DATEVALUE EDATE EOMONTH TODAY WORKDAY WORKDAY.INTL COUPNCD COUPPCD')], ['dd/mm/yyyy hh:mm', set('NOW')], ['hh:mm:ss', set('TIME TIMEVALUE')],
  ['0.00%', set('RATE IRR MIRR XIRR EFFECT NOMINAL RRI YIELD YIELDDISC YIELDMAT DISC INTRATE TBILLEQ TBILLYIELD ODDFYIELD ODDLYIELD PERCENTOF')],
  ['#,##0.00', set('PMT IPMT PPMT PV FV NPV XNPV CUMIPMT CUMPRINC ISPMT SLN SYD DB DDB VDB ACCRINT ACCRINTM AMORDEGRC AMORLINC RECEIVED')],
];
const formatOf = (n: string) => FORMATS.find(([, s]) => s.has(n))?.[0];
const YEAR: Record<string, number> = { '365': 2099 };
const ERRORS: Record<string, string> = {
  '#DIV/0!': 'ada pembagian dengan nol', '#N/A': 'yang dicari tidak ketemu', '#VALUE!': 'ada isian yang jenisnya salah, misalnya teks di tempat angka', '#REF!': 'ada rujukan ke sel yang tidak ada',
  '#NUM!': 'ada angka di luar batas yang boleh', '#NAME?': 'ada nama yang tidak dikenal', '#NULL!': 'ada rentang yang salah tulis', '#CALC!': 'hasilnya kosong', '#SPILL!': 'tempat hasilnya tidak cukup',
};

export function parse(data: string): Spec[] {
  return data.trim().split('\n').map((line) => {
    const [name, since, title, use, params, example, expected] = line.split('|') as [string, string, string, string, string, string, string];
    return { name, since, title, use, example, expected, params: params ? (params === 'x' ? ['rumus:x'] : splitTop(params, ';')).map((p, i) => {
      const at = p.lastIndexOf(':', p.includes('{') ? p.indexOf('{') : undefined), code = p.slice(at + 1), list = /\{(.*)\}/s.exec(code)?.[1];
      return { key: `p${i + 1}`, label: p.slice(0, at)[0]!.toUpperCase() + p.slice(1, at), kind: code[0] as Param['kind'], optional: code.includes('?') && !list, many: /\+/.test(code) && !list, inherit: code.includes('!') && !list, ...(list ? { options: list.split(',').map((o) => { const e = /^("[^"]*"|[^=]*)=(.*)$/s.exec(o)!; return [e[1]!, e[2]!] as [string, string]; }) } : {}) };
    }) : [] };
  });
}

const HINT: Record<Kind, string> = { s: 'kolom, sel, atau nilai', r: 'klik kolom di grid', c: 'misalnya >100', x: '' };
function field(p: Param, s: Spec): Field {
  if (p.options) return { kind: 'choice', label: p.label, ...(p.options.some((o) => !o[0]) ? { optional: true } : {}), options: p.options, value: p.options[0]![0] };
  if (p.kind === 'x') return { kind: 'formula', label: 'Rumus', value: s.example };
  return { kind: 'arg', label: p.label, ...(p.optional ? { optional: true } : {}), hint: p.many ? `${HINT[p.kind as Kind]}, boleh lebih dari satu` : HINT[p.kind as Kind] };
}

/** Susun rumus untuk satu baris. */
export function formula(s: Spec, i: Input, c: Ctx, r: number): { f: string; row: boolean; col?: number } {
  const sheet = SPILL.has(s.name); let row = false, col: number | undefined;
  if (s.params[0]?.kind === 'x') { const b = buildArg(String(i.p1 ?? ''), 'x', c, r, true); return { f: `=${b.f}`, row: false }; }
  const args = s.params.map((p) => {
    const v = i[p.key]; if (blank(v)) return '';
    if (p.options) return String(v);
    const all: Built[] = (p.many ? splitTop(String(v), ';') : [String(v)]).filter((x) => x.trim()).map((x) => buildArg(x, p.kind as Kind, c, r, sheet));
    for (const b of all) { row ||= b.row; if (p.inherit && b.col !== undefined) col ??= b.col; }
    return all.map((b) => b.f).join(',');
  });
  while (args.length && args.at(-1) === '') args.pop();
  return { f: `=${s.name}(${args.join(',')})`, row, col };
}

const limitedActions: ActionDef[] = limited.trim().split('\n').map((l) => { const [name, label, reason] = l.split('|') as [string, string, string]; return { id: `fn-${name}`, category: 'fn:limited', label, keywords: [name.toLowerCase()], sentence: '', fields: {}, output: 'cell', fn: { name, limited: reason }, build: () => { throw new UserError('Fungsi ini belum bisa dipakai di sini.'); }, explain: () => reason }; });

function toAction(s: Spec, category: `fn:${string}`): ActionDef {
  const spill = SPILL.has(s.name), old = +s.since > 2016 ? YEAR[s.since] ?? +s.since : s.since === '365' ? 2099 : 0;
  return {
    id: `fn-${s.name}`, category, label: s.title, keywords: [s.name.toLowerCase()], fn: { name: s.name, about: s.use, ...(/(?<![\w"])\$?[A-Z]{1,3}\d+(?![\w("])/.test(s.example) || s.params[0]?.kind === 'x' || /^[~#]/.test(s.expected) ? {} : { example: s.example, result: s.expected }) },
    ...(s.since ? { minExcel: s.since as MinExcel } : {}), sentence: '', fields: Object.fromEntries(s.params.map((p) => [p.key, field(p, s)])),
    output: (i, c) => { if (spill) return 'sheet'; try { return c && formula(s, i, c, c.t.r1).row ? 'column' : 'cell'; } catch { return 'cell'; } },
    validate: (i, c) => {
      const out: Issue[] = [];
      if (old && !c.modern) out.push({ level: 'warn', text: `${s.name} baru ada di Excel ${s.since === '365' ? '365' : s.since}. Di versi sebelumnya hasilnya jadi #NAME?.` });
      try { const b = formula(s, i, c, c.t.r1), bad = checkSyntax(b.f); if (bad) out.push({ level: 'error', text: bad }); if (b.row && spill) out.push({ level: 'error', text: 'Isian ini cuma bisa memakai satu sel, bukan satu kolom. Klik satu sel di grid.' }); } catch (e) { if (!(e instanceof UserError)) throw e; out.push({ level: 'error', text: e.message }); }
      return out;
    },
    build: (i, c) => {
      const first = formula(s, i, c, c.t.r1), fmt = formatOf(s.name) ?? (first.col === undefined ? undefined : c.col(first.col).fmt);
      if (spill) return { kind: 'sheet', sheets: [{ name: s.title, rows: Array.from({ length: fmt && first.col !== undefined ? c.n : 1 }, (_, r) => [{ ...(r ? {} : { f: first.f, spill: true }), ...(fmt ? { fmt } : {}) }]) }] };
      if (first.row) return { kind: 'column', columns: [{ title: s.title, f: (r) => formula(s, i, c, r).f, ...(fmt ? { fmt } : {}) }] };
      return { kind: 'cells', items: [{ label: s.title, f: first.f, ...(fmt ? { fmt } : {}) }] };
    },
    explain: () => s.use,
    summary: (values: Scalar[]) => {
      const bad = values.filter(isErr) as string[]; if (!bad.length) return null;
      const why = ERRORS[bad[0]!]; return `${values.filter((v) => v !== null && v !== '').length > 1 ? `${bad.length.toLocaleString('id-ID')} sel hasilnya` : 'Hasilnya'} ${bad[0]}${why ? `, artinya ${why}` : ''}.`;
    },
  };
}
export const SPECS = FUNCTION_GROUPS.flatMap((g) => parse(g.data).map((s) => ({ ...s, group: g.id })));
export const FUNCTION_ACTIONS: ActionDef[] = [...SPECS.map((s) => toAction(s, s.group as `fn:${string}`)), ...limitedActions];
FUNCTION_GROUPS.push({ id: 'fn:limited', label: 'Belum bisa di sini', data: '' });
