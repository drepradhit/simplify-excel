// Keadaan aplikasi di luar React. Komponen membaca lewat useSession dan memanggil fungsi di bawah.
import { useSyncExternalStore } from 'react';
import type { Grid, Inverse, Selection } from '../grid/univer';
import { detectTable, display, xfIndex, type Override, type SheetData, type Source, type Table } from '../detect/table';
import { isBlank, parseDate, parseNumber } from '../detect/values';
import { Ctx, UserError } from '../actions/ctx';
import { check, defaults, missing, pairColumns, plan, sheetName, type Dest, type Plan } from '../actions/run';
import type { ActionDef, Fix, Input, Issue } from '../actions/types';
import type { Patch, Scalar, SetCell } from '../xlsx/patch/types';
import type { FileErrorCode } from '../xlsx/read/package';
import type { Notice, SheetMeta } from '../xlsx/read/convert';
import type { Request, Response } from '../worker/worker';
import { a1 } from '../xlsx/ref';

export interface Preview { plan: Plan; explain: string; summary: string | null }
interface Entry { label: string; source: string; patches: Patch[]; inverse: Inverse; recalc?: () => Patch[] }
type Step = 'empty' | 'loading' | 'ready' | 'error';
export interface State {
  step: Step;
  progress: [number, number];
  error: { title: string; help: string } | null;
  file: { name: string; size: number } | null;
  sheets: { name: string; hidden: boolean; color: string }[];
  active: string;
  source: string;
  zoom: number;
  selection: Selection | null;
  table: Table | null;
  overrides: Record<string, Override>;
  other: string;
  action: ActionDef | null;
  input: Input;
  armed: string | null;
  dest: Dest;
  excel: 'old' | 'new';
  sep: ';' | ',';
  issues: Issue[];
  missing: string[];
  touched: boolean;
  preview: Preview | null;
  busy: boolean;
  problem: string | null;
  applied: string | null;
  undo: string | null;
  redo: string | null;
  dirty: boolean;
  notices: Notice[];
  status: string;
  saving: boolean;
  pick: { name: string; tables: { sheet: string; rows: number }[] } | null;
}

const initial: State = {
  step: 'empty', progress: [0, 1], error: null, file: null, sheets: [], active: '', source: '', zoom: 1, selection: null, table: null, overrides: {}, other: '',
  action: null, input: {}, armed: null, dest: { type: 'auto' }, excel: 'old', sep: ';', issues: [], missing: [], touched: false, preview: null, busy: false, problem: null, applied: null,
  undo: null, redo: null, dirty: false, notices: [], status: '', saving: false, pick: null,
};

let state = initial;
const listeners = new Set<() => void>();
const set = (p: Partial<State>) => { state = { ...state, ...p }; listeners.forEach((f) => f()); };
export const getState = () => state;
export const useSession = () => useSyncExternalStore((f) => (listeners.add(f), () => listeners.delete(f)), getState);

/* ---------- worker ---------- */
let worker: Worker | null = null, seq = 0;
const jobs = new Map<number, { ok: (r: any) => void; no: (e: WorkerError) => void; progress?: (p: [number, number]) => void }>();
class WorkerError extends Error { constructor(public code: FileErrorCode | 'unknown', message: string) { super(message); } }
type Job = Request extends infer R ? (R extends unknown ? Omit<R, 'id'> : never) : never;
function call<T>(job: Job, progress?: (p: [number, number]) => void): Promise<T> {
  worker ??= (() => {
    const w = new Worker(new URL('../worker/worker.ts', import.meta.url), { type: 'module' });
    const fail = (message: string) => { for (const j of jobs.values()) j.no(new WorkerError('unknown', message)); jobs.clear(); worker?.terminate(); worker = null; };
    w.onmessage = (e: MessageEvent<Response>) => { const m = e.data, j = jobs.get(m.id); if (!j) return; if ('progress' in m) return j.progress?.(m.progress); jobs.delete(m.id); if ('error' in m) j.no(new WorkerError(m.error, m.message)); else j.ok(m); };
    w.onerror = (e) => fail(e.message || 'worker berhenti');
    return w;
  })();
  const id = ++seq;
  return new Promise((ok, no) => { jobs.set(id, { ok, no, progress }); worker!.postMessage({ ...job, id }); });
}
type Opened = Extract<Response, { opened: unknown }>;

const HELP: Record<FileErrorCode | 'unknown', { title: string; help: string }> = {
  password: { title: 'File ini dikunci password.', help: 'Buka di Excel, hapus password lewat File > Info > Lindungi Buku Kerja, simpan, lalu coba lagi.' },
  xls: { title: 'Ini format Excel lama (.xls).', help: 'Buka di Excel, pilih File > Simpan Sebagai, ganti tipenya jadi Buku Kerja Excel (.xlsx), lalu masukkan file barunya.' },
  corrupt: { title: 'File ini rusak atau belum selesai diunduh.', help: 'Coba buka di Excel. Kalau Excel menawarkan perbaikan, simpan hasil perbaikannya, lalu coba lagi.' },
  'too-big': { title: 'Isi file ini terlalu besar untuk dibuka di browser.', help: 'Hapus sheet atau baris yang tidak dipakai, simpan, lalu coba lagi.' },
  'not-excel': { title: 'Ini bukan file Excel.', help: 'Pilih file .xlsx, .xlsm, atau .csv.' },
  empty: { title: 'File ini tidak ada isinya.', help: 'Cek lagi file yang kamu pilih, ukurannya 0.' },
  unknown: { title: 'File ini gagal dibaca.', help: 'Coba buka dan simpan ulang di Excel, lalu masukkan lagi.' },
};

/* ---------- grid ---------- */
let grid: Grid | null = null, gridReady: Promise<Grid> | null = null, box: HTMLElement | null = null;
let original: Uint8Array | null = null, meta: Record<string, SheetMeta> = {};
let past: Entry[] = [], future: Entry[] = [];
let live: Inverse | null = null, previewSheets: string[] = [];
/** Semua perubahan grid antre di sini supaya preview lama selalu dicabut sebelum yang baru dipasang. */
let queue: Promise<unknown> = Promise.resolve();
const enqueue = <T>(fn: () => Promise<T> | T): Promise<T> => { const p = queue.then(fn); queue = p.catch(() => undefined); return p; };

export const attachGrid = (el: HTMLElement | null) => { box = el; };
export const preloadGrid = () => { void import('../grid/univer'); };
function getGrid(): Promise<Grid> {
  return (gridReady ??= import('../grid/univer').then(({ createGrid }) => (grid = createGrid(box!, {
    select: onSelect,
    edit: (patches, inverse) => void enqueue(() => onEdit(patches, inverse)),
    blocked: () => set({ status: 'Di sini yang bisa diubah cuma isi sel dan lebar kolom. Perubahan lain lakukan di Excel setelah filenya di-download.' }),
    undo: () => void undo(),
    redo: () => void redo(),
    sheet: onSheet,
    zoom: (zoom) => set({ zoom }),
  }))).catch((e) => { gridReady = null; throw e; }));
}

export const source: Source = {
  sheets: () => grid!.sheets().map((s) => s.name).filter((n) => !previewSheets.includes(n)),
  data(name) {
    const d = grid!.data(name) as SheetData | undefined, spilled = d && grid!.arrayCells(name);
    if (!d || !spilled) return d;
    const cellData: SheetData['cellData'] = { ...d.cellData };
    for (const [r, cells] of Object.entries(spilled)) {
      const row = (cellData[r] = { ...cellData[r] });
      for (const [c, a] of Object.entries(cells)) if (a && (row[c]?.v === undefined || row[c].v === null)) row[c] = { ...row[c], v: a.v, t: a.t };
    }
    return { ...d, cellData };
  },
  style: (s) => grid!.styleOf(s),
  tables: (name) => meta[name]?.tables ?? [],
};
const detect = (sheet: string) => (sheet ? detectTable(source, sheet, state.overrides[sheet] ?? {}) : null);

export async function openFile(file: File) {
  if (state.dirty && !confirm('Perubahan di file sekarang belum di-download. Tetap ganti file?')) return;
  // Dibatasi sebelum dibaca: browser gagal tanpa pesan kalau berkasnya tidak muat di memori
  if (file.size > 300e6) return set({ ...initial, step: 'error', error: HELP['too-big'], excel: state.excel, sep: state.sep });
  set({ ...initial, step: 'loading', file: { name: file.name, size: file.size }, action: state.action, excel: state.excel, sep: state.sep });
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const [r, g, fonts] = await Promise.all([call<Opened>({ op: 'open', name: file.name, bytes }, (progress) => set({ progress })), getGrid(), import('../grid/fonts')]);
    const fontNotices = await fonts.loadFonts(r.opened.fonts);
    await enqueue(async () => {
      original = r.bytes; meta = r.opened.meta; past = []; future = []; live = null; previewSheets = []; lastSelection.clear();
      const drawn = g.load(r.opened.data); g.setLocale('id'); await drawn;
    });
    const sheets = g.sheets(), active = g.active();
    set({ step: 'ready', sheets, active, source: active, zoom: 1, notices: [...r.opened.notices, ...fontNotices], selection: { sheet: active, r1: 0, c1: 0, r2: 0, c2: 0, wholeColumn: false } });
    set({ table: detect(active) });
    if (state.action) chooseAction(state.action); else set({ status: `${file.name} terbuka.` });
  } catch (e) {
    const code = e instanceof WorkerError ? e.code : 'unknown';
    if (code === 'unknown') console.error(e);
    grid?.unload(); original = null; past = []; future = [];
    set({ ...initial, step: 'error', error: HELP[code], file: { name: file.name, size: file.size }, action: state.action, excel: state.excel, sep: state.sep, status: HELP[code].title });
  }
}

/* ---------- pilih sheet, kolom, dan aksi ---------- */
const lastSelection = new Map<string, Selection>();
const seen = (name: string) => ({ active: name, selection: lastSelection.get(name) ?? { sheet: name, r1: 0, c1: 0, r2: 0, c2: 0, wholeColumn: false } });
function onSheet(name: string) {
  if (state.step !== 'ready') return;
  set(seen(name));
  // Mengintip sheet lain saat form sedang diisi tidak boleh menghapus isiannya
  if (!previewSheets.includes(name) && name !== state.source && !state.touched) setSource(name);
}
export function goToSheet(name: string) { grid?.activate(name); set(seen(name)); remark(); if (!previewSheets.includes(name) && name !== state.source && !state.touched) setSource(name); }
export function setSource(name: string) {
  set({ source: name, table: detect(name) });
  if (state.active !== name) { grid?.activate(name); set({ active: name }); }
  if (state.action) chooseAction(state.action);
}
export function setOverride(o: Override | null) {
  const overrides = { ...state.overrides }; if (o) overrides[state.source] = { ...overrides[state.source], ...o }; else delete overrides[state.source];
  set({ overrides }); set({ table: detect(state.source) });
  if (state.action) { const keep = state.input; chooseAction(state.action); const cols = new Set(state.table?.columns.map((k) => k.c)); const ok = Object.entries(keep).filter(([k, v]) => { const f = state.action!.fields[k]; return f && (f.kind === 'col' && f.from !== 'other' ? cols.has(v) : f.kind === 'cols' && f.from !== 'other' ? (v as number[]).every((x) => cols.has(x)) : f.kind !== 'conds'); }); setInput(Object.fromEntries(ok)); }
}

export const outputOf = (a: ActionDef) => (typeof a.output === 'function' ? a.output(state.input, state.table ? makeCtx() : null) : a.output);
const needsOther = (a: ActionDef) => Object.values(a.fields).some((f) => f.kind === 'table');
/** Pembacaan ulang tabel tidak boleh ikut membaca preview yang sedang tampil, jadi Ctx dibuat setelah preview dicabut. */
const makeCtx = () => new Ctx(source, state.table!, state.other ? detect(state.other) : null, state.excel);

export function chooseAction(action: ActionDef | null) {
  set({ action, input: {}, dest: { type: 'auto' }, preview: null, ...(state.preview ? { status: '' } : {}), problem: null, applied: null, issues: [], missing: [], armed: null, touched: false });
  if (!action || state.step !== 'ready' || !state.table) { void enqueue(removePreview); return; }
  void enqueue(() => {
    removePreview();
    const sheets = source.sheets().filter((s) => s !== state.source && !source.data(s)?.hidden && detect(s));
    set({ other: needsOther(action) ? (sheets.includes(state.other) ? state.other : (sheets[0] ?? '')) : '' });
    const input = defaults(action, makeCtx()); set({ input, missing: missing(action, input) });
    set({ armed: nextArmed() });
  }).then(schedule);
}
const nextArmed = () => state.missing.find((k) => { const f = state.action!.fields[k]!; return f.kind === 'col' || f.kind === 'cols'; }) ?? null;
export function setInput(p: Input) {
  if (!state.action) return;
  const input = { ...state.input, ...p };
  for (const [k, f] of Object.entries(state.action.fields)) if (f.kind === 'table' && k in p && p[k] !== state.other) {
    set({ other: p[k] });
    for (const [q, g] of Object.entries(state.action.fields)) if ('from' in g && g.from === 'other') input[q] = g.kind === 'cols' ? [] : null;
  }
  if (state.other && Object.values(state.action.fields).some((f) => f.kind === 'col' && f.same)) pairColumns(state.action, input, makeCtx());
  set({ input, missing: missing(state.action, input), touched: true, applied: null });
  schedule();
}
export function arm(armed: string | null) { set({ armed }); }
export function setDest(dest: Dest) { set({ dest, touched: true }); schedule(); }
export function setExcel(excel: State['excel']) { set({ excel }); schedule(); }
export function setSep(sep: State['sep']) { set({ sep }); }
export function announce(status: string) { set({ status }); }

function onSelect(selection: Selection) {
  lastSelection.set(selection.sheet, selection); set({ selection });
  const { action, armed, table, dest } = state; if (!action || !table) return;
  if (dest.type === 'cell' && state.armed === '@dest') { if (selection.r1 === selection.r2 && selection.c1 === selection.c2) { set({ armed: null }); setDest({ type: 'cell', sheet: selection.sheet, r: selection.r1, c: selection.c1 }); } return; }
  const f = armed ? action.fields[armed] : undefined; if (!armed || !f) return;
  if (f.kind === 'arg') { const t = selection.sheet === state.source ? table : detect(selection.sheet); if (t) { setInput({ [armed]: rangeText(selection, t) }); } return; }
  if (f.kind !== 'col' && f.kind !== 'cols') return;
  const t = f.from === 'other' ? detect(state.other) : table;
  if (!t || selection.sheet !== t.sheet || !(selection.wholeColumn || selection.r1 === t.header)) return;
  const cols = t.columns.filter((k) => k.c >= selection.c1 && k.c <= selection.c2).map((k) => k.c); if (!cols.length) return;
  if (f.kind === 'col') { setInput({ [armed]: cols[0] }); set({ armed: nextArmed() }); }
  else { const cur = state.input[armed] as number[]; setInput({ [armed]: cols.length === 1 && cur.includes(cols[0]!) ? cur.filter((x) => x !== cols[0]) : [...new Set([...cur, ...cols])] }); }
}
/** Klik di grid untuk isian fungsi: kolom utuh jadi nama kolomnya, selain itu jadi alamat sel. */
function rangeText(s: Selection, t: Table): string {
  if (s.sheet === state.source && (s.wholeColumn || s.r1 === t.header) && s.c1 === s.c2) { const k = t.columns.find((x) => x.c === s.c1); if (k) return `[${k.label}]`; }
  const A = (r: number, c: number) => a1(r, c, '$'), last = s.wholeColumn ? t.r2 : s.r2, first = s.wholeColumn ? t.r1 : s.r1;
  const ref = first === last && s.c1 === s.c2 ? A(first, s.c1) : `${A(first, s.c1)}:${A(last, s.c2)}`;
  return s.sheet === state.source ? ref : `'${s.sheet.replace(/'/g, "''")}'!${ref}`;
}

/* ---------- preview ---------- */
let timer = 0, turn = 0;
function removePreview() {
  if (live && grid) {
    // Kalau sheet yang tampil ikut terhapus, Univer pindah ke sheet tetangga dan itu terbaca sebagai pilihan user
    if (previewSheets.includes(state.active)) { grid.activate(state.source); set(seen(state.source)); }
    grid.revert(live); live = null; if (previewSheets.length) { previewSheets = []; set({ sheets: grid.sheets() }); }
  }
  grid?.clearMarks();
  if (state.preview) set({ preview: null, status: '' });
}
function schedule() {
  clearTimeout(timer); const my = ++turn; if (state.step !== 'ready' || !state.action) return;
  const big = (state.table ? state.table.r2 - state.table.r1 : 0) > 20000;
  set({ busy: true });
  timer = window.setTimeout(() => void enqueue(() => (my === turn ? makePreview(my) : undefined)), big ? 600 : 180);
}
/** Biar browser sempat menggambar tulisan "Menghitung" sebelum kerja berat. */
const paint = () => new Promise<void>((ok) => requestAnimationFrame(() => setTimeout(ok)));
async function makePreview(my: number) {
  removePreview(); await paint(); if (my !== turn) return;
  const { action, input, table, dest } = state; if (!action) return set({ busy: false });
  if (!table) return set({ busy: false, problem: 'Sheet ini belum punya tabel yang bisa dibaca.' });
  try {
    const c = makeCtx(), miss = missing(action, input);
    if (needsOther(action) && !c.other) return set({ busy: false, issues: [], missing: miss, problem: null });
    const fieldsReady = !miss.length; const issues = fieldsReady ? check(action, input, c) : check({ ...action, validate: undefined }, input, c);
    if (dest.type === 'cell' && fieldsReady && (!isBlank(c.val(dest.r, dest.c, dest.sheet)) || c.cell(dest.r, dest.c, dest.sheet)?.f)) issues.push({ level: 'error', field: '@dest', text: `Sel ${a1(dest.r, dest.c)} sudah ada isinya. Pilih sel kosong.` });
    set({ issues, missing: miss, problem: null });
    if (!fieldsReady || issues.some((x) => x.level === 'error')) return set({ busy: false });
    const P = plan(action, input, c, dest);
    previewSheets = P.patches.flatMap((p) => (p.type === 'addSheet' ? [p.name] : []));
    live = await grid!.apply(P.patches);
    settleSpill(P); await settleWidths(P);
    const first = P.marks[0]!, values = P.marks.flatMap((m) => { const out: Scalar[] = []; for (let r = m.r1; r <= m.r2; r++) for (let k = m.c1; k <= m.c2; k++) out.push(grid!.value(m.sheet, r, k)); return out; });
    const explain = action.explain(input, c), summary = action.summary?.(values, input, c) ?? null;
    if (my !== turn) return;
    set({ busy: false, preview: { plan: P, explain, summary }, sheets: grid!.sheets(), status: `Preview siap di ${P.where}.${summary ? ` ${summary}` : ''}` });
    grid!.reveal(first.sheet, Math.max(0, first.r1), first.c1); set(seen(first.sheet)); remark();
  } catch (e) {
    if (!(e instanceof UserError)) console.error(e);
    removePreview();
    set({ busy: false, problem: e instanceof UserError ? e.message : 'Hasilnya gagal dihitung. Coba pilih kolom lain.' });
  }
}
function remark() { if (state.preview) grid?.mark(state.preview.plan.marks); }
/** Ukuran hasil melebar baru diketahui setelah mesin menghitung. Excel butuh rentangnya di file. */
function settleSpill(P: Plan) {
  for (const p of P.patches) if (p.type === 'setCell' && p.spill) {
    const s = grid!.spill(p.sheet, p.r, p.c); if (!s) continue; p.spill = s;
    const m = P.marks.find((x) => x.sheet === p.sheet); if (m) { m.r2 = Math.max(p.r + s.rows - 1, m.r1); m.c2 = Math.max(m.c2, p.c + s.cols - 1); if (P.patches.some((x) => x.type === 'addSheet' && x.name === p.sheet)) for (let k = m.c1; k <= m.c2; k++) if (!P.patches.some((x) => x.type === 'setColumnWidth' && x.sheet === p.sheet && x.c === k)) P.patches.push({ type: 'setColumnWidth', sheet: p.sheet, c: k, px: 64 }); }
  }
}

/** Panjang isi rumus baru diketahui setelah dihitung. Kolom hanya dilebarkan, tidak pernah disempitkan. */
async function settleWidths(P: Plan) {
  const wider = P.patches.flatMap((p) => {
    const m = p.type === 'setColumnWidth' && P.marks.find((x) => x.sheet === p.sheet && p.c >= x.c1 && p.c <= x.c2); if (!m || p.type !== 'setColumnWidth') return [];
    let n = 0; for (let r = m.r1; r <= Math.min(m.r2, m.r1 + 500); r++) { const v = grid!.value(p.sheet, r, p.c); if (v !== null) n = Math.max(n, display(v, styleAt(p.sheet, r, p.c)).length); }
    const px = Math.min(320, Math.round(n * 7.2 + 14)); if (px <= p.px) return []; p.px = px; return [p];
  });
  if (wider.length) await grid!.apply(wider);
}
const styleAt = (sheet: string, r: number, c: number) => grid!.styleOf((grid!.data(sheet) as SheetData | undefined)?.cellData?.[r]?.[c]?.s).n?.pattern;

/* ---------- terapkan, batalkan, ulangi ---------- */
const sync = () => set({ undo: past.at(-1)?.label ?? null, redo: future.at(-1)?.label ?? null, dirty: past.length > 0, sheets: grid!.sheets() });
const refresh = () => set({ table: detect(state.source) });
function commit(e: Omit<Entry, 'source'>) { past.push({ ...e, source: state.source }); future = []; sync(); }

export function applyPreview() {
  return enqueue(() => {
    const { preview, action, input } = state; if (!preview || !live || !action) return;
    const P = preview.plan, inverse = live; live = null; previewSheets = [];
    commit({ label: action.label, patches: P.patches, inverse, recalc: recalcOf(action, input, P) });
    grid!.clearMarks();
    set({ preview: null, applied: `${action.label}: hasilnya sudah masuk ke ${P.where}.`, status: `Diterapkan di ${P.where}.`, touched: false, issues: [] });
    refresh();
  });
}
export function again() { const a = state.action; chooseAction(a); }

/** Sel yang nilainya dihitung aplikasi harus ikut berubah waktu data asal diedit, sama seperti rumusnya di Excel. */
function recalcOf(action: ActionDef, input: Input, P: Plan): Entry['recalc'] {
  const cells = P.patches.filter((p): p is SetCell => p.type === 'setCell' && !!p.precomputed); if (!cells.length) return;
  const table = state.table!, other = state.other ? detect(state.other) : null, excel = state.excel, m = P.marks[0]!;
  return () => {
    const out = action.build(input, new Ctx(source, table, other, excel));
    return cells.flatMap((p) => { const v = out.kind === 'column' ? out.columns[p.c - m.c1]?.v?.(p.r) : out.kind === 'cells' ? out.items[p.r - m.r1]?.v : undefined; return v === undefined ? [] : [{ ...p, v }]; });
  };
}
async function rerun() { for (const e of past) if (e.recalc) { const now = e.recalc(); const changed = now.filter((p) => p.type === 'setCell' && p.v !== grid!.value(p.sheet, p.r, p.c)); if (changed.length) await grid!.apply(changed); } }

async function onEdit(patches: Patch[], inverse: Inverse) {
  const width = patches.every((p) => p.type === 'setColumnWidth');
  // Edit di atas preview: preview dicabut dulu. Sel yang diedit tetap dipasang lagi karena mungkin ikut tercabut
  if (live) { removePreview(); await grid!.apply(patches.filter((p) => p.type !== 'setCell' || source.sheets().includes(p.sheet))); }
  if (patches.some((p) => 'sheet' in p && !source.sheets().includes(p.sheet))) return;
  commit({ label: width ? 'Ubah lebar kolom' : 'Ubah isi sel', patches, inverse });
  if (!width) { await rerun(); refresh(); }
  schedule();
}
const step = (from: Entry[], to: Entry[], run: (e: Entry) => Promise<unknown> | unknown, word: string) => enqueue(async () => {
  const e = from.pop(); if (!e) return; removePreview(); to.push(e); await run(e); await rerun();
  // Univer pindah ke sheet tetangga waktu sheet hasil dicabut, jadi tampilan dikembalikan ke sheet asal perubahannya
  const n = grid!.sheets().some((s) => s.name === e.source) ? e.source : grid!.active(); grid!.activate(n); set({ source: n, ...seen(n), touched: false });
  sync(); refresh(); set({ status: `${word}: ${e.label}.`, applied: null });
  if (state.action) chooseAction(state.action);
});
export const undo = () => step(past, future, (e) => grid!.revert(e.inverse), 'Dibatalkan');
export const redo = () => step(future, past, async (e) => { e.inverse = await grid!.apply(e.patches); }, 'Diulangi');

/* ---------- perbaikan data ---------- */
export function fix(f: Fix) {
  return enqueue(async () => {
    removePreview(); const run = f.run, c = makeCtx(); let patches: Patch[] = [], done = '';
    if (run.type === 'unmerge') {
      const t = state.table!, merges = source.data(t.sheet)?.mergeData ?? [], name = sheetName(c, `${t.sheet} isi ulang`); patches.push({ type: 'addSheet', name });
      for (let r = t.header; r <= t.r2; r++) for (let k = t.c1; k <= t.c2; k++) { const m = merges.find((x) => r >= x.startRow && r <= x.endRow && k >= x.startColumn && k <= x.endColumn); const o = c.copy(m ? m.startRow : r, m ? m.startColumn : k); if (!isBlank(o.v)) patches.push({ type: 'setCell', sheet: name, r: r - t.header, c: k - t.c1, v: o.v, style: { base: o.xf ?? 0, ...(o.fmt ? { numFmt: o.fmt } : {}) } }); }
      for (const k of t.columns) patches.push({ type: 'setColumnWidth', sheet: name, c: k.c - t.c1, px: 110 });
      done = name;
    } else {
      const t = run.sheet === state.source ? state.table! : detect(run.sheet)!;
      for (let r = t.r1; r <= t.r2; r++) { const x = c.cell(r, run.c, run.sheet), v = c.val(r, run.c, run.sheet); if (typeof v !== 'string' || x?.f) continue; const n = run.type === 'toNumber' ? parseNumber(v, run.style) : parseDate(v, run.order); if (n === null) continue; const cur = c.fmt(r, run.c, run.sheet); patches.push({ type: 'setCell', sheet: run.sheet, r, c: run.c, v: n, style: { base: xfIndex(x?.s), numFmt: run.type === 'toDate' ? 'dd/mm/yyyy' : v.includes('%') ? '0.0%' : !cur || cur === '@' ? (n % 1 ? '#,##0.00' : '#,##0') : cur } }); }
    }
    if (!patches.length) return;
    commit({ label: f.label, patches, inverse: await grid!.apply(patches) }); await rerun();
    set({ status: `${f.label}: ${patches.filter((p) => p.type === 'setCell').length.toLocaleString('id-ID')} sel.` });
    if (done) { grid!.activate(done); set({ source: done, active: done, touched: false }); refresh(); if (state.action) chooseAction(state.action); } else { refresh(); schedule(); }
  });
}

/* ---------- tabel dari file kedua ---------- */
let second: Opened | null = null;
export async function openSecond(file: File) {
  set({ busy: true, problem: null });
  try {
    second = await call<Opened>({ op: 'open', name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) });
    const src = secondSource(second), tables = src.sheets().flatMap((s) => { const t = detectTable(src, s); return t && t.r2 >= t.r1 ? [{ sheet: s, rows: t.r2 - t.header }] : []; });
    set({ busy: false });
    if (!tables.length) set({ problem: `${file.name} tidak punya tabel yang bisa dibaca.` }); else if (tables.length === 1) importSecond(tables[0]!.sheet); else set({ pick: { name: file.name, tables } });
  } catch (e) { const h = HELP[e instanceof WorkerError ? e.code : 'unknown']; set({ busy: false, problem: `${file.name}: ${h.title} ${h.help}` }); }
}
function secondSource(o: Opened): Source { const d = o.opened.data, all = Object.values(d.sheets); return { sheets: () => d.sheetOrder.map((id) => d.sheets[id]!.name!), data: (n) => all.find((s) => s.name === n) as SheetData | undefined, style: (s) => (typeof s === 'string' ? d.styles[s] : s) ?? {}, tables: (n) => o.opened.meta[n]?.tables ?? [] }; }
export function importSecond(sheet: string) {
  if (!second) return; const src = secondSource(second), t = detectTable(src, sheet)!, from = new Ctx(src, t); second = null; set({ pick: null });
  return enqueue(async () => {
    removePreview(); const name = sheetName(makeCtx(), sheet), patches: Patch[] = [{ type: 'addSheet', name }];
    for (let r = t.header; r <= t.r2; r++) for (const k of t.columns) { const v = r === t.header ? k.name || k.label : from.val(r, k.c), fmt = from.fmt(r, k.c); if (!isBlank(v)) patches.push({ type: 'setCell', sheet: name, r: r - t.header, c: k.c - t.c1, v, ...(r === t.header ? { style: { base: 0, bold: true } } : fmt ? { style: { base: 0, numFmt: fmt } } : {}) }); }
    for (const k of t.columns) patches.push({ type: 'setColumnWidth', sheet: name, c: k.c - t.c1, px: 110 });
    commit({ label: `Salin tabel ${sheet}`, patches, inverse: await grid!.apply(patches) });
    grid!.activate(state.source); set({ active: state.source });
    const key = Object.entries(state.action?.fields ?? {}).find(([, f]) => f.kind === 'table')?.[0]; if (key) setInput({ [key]: name });
    set({ status: `Tabel ${sheet} disalin ke sheet ${name}.` });
  });
}
export const cancelPick = () => { second = null; set({ pick: null }); };
export const tableSheets = () => (state.step === 'ready' && grid ? state.sheets.filter((s) => !s.hidden && s.name !== state.source && !previewSheets.includes(s.name)).map((s) => s.name).filter((n) => detect(n)) : []);
export const isPreviewSheet = (n: string) => previewSheets.includes(n);
export const otherTable = () => (state.step === 'ready' && state.other ? detect(state.other) : null);
export const cellInfo = () => { const s = state.selection; if (!s || !grid || state.step !== 'ready') return null; const x = source.data(s.sheet)?.cellData?.[s.r1]?.[s.c1]; return { ref: a1(s.r1, s.c1), f: (x?.f ?? x?.custom?.f ?? '') as string, v: grid.value(s.sheet, s.r1, s.c1) }; };
export const setZoom = (z: number) => grid?.zoom(Math.min(4, Math.max(0.25, z)));

/* ---------- download ---------- */
export function exportName(name: string): string { const m = /^(.*?)(\.[^.]*)?$/.exec(name)!; return `${m[1]} - hasil.${/\.xlsm$/i.test(name) ? 'xlsm' : 'xlsx'}`; }
export async function download() {
  if (!original || !state.file) return; set({ saving: true });
  try {
    const pending = !!state.preview;
    const patches = await enqueue(() => {
      removePreview();
      return past.flatMap((e) => e.patches).map((p) => {
        // Nilai hasil hitung ikut ditulis supaya file tetap terbaca di aplikasi yang tidak menghitung ulang, misalnya pratinjau di HP
        if (p.type !== 'setCell' || (p.v !== undefined && !p.precomputed)) return p;
        const v = grid!.value(p.sheet, p.r, p.c); return v === null ? p : { ...p, v };
      });
    });
    if (pending) schedule();
    const r = await call<Extract<Response, { exported: unknown }>>({ op: 'export', bytes: original, patches });
    const url = URL.createObjectURL(new Blob([r.exported as Uint8Array<ArrayBuffer>])), a = document.createElement('a'), name = exportName(state.file.name);
    a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    set({ saving: false, dirty: false, status: pending ? `${name} di-download. Preview yang belum diterapkan tidak ikut.` : `${name} di-download.` });
  } catch (e) { console.error(e); set({ saving: false, status: 'File hasil gagal dibuat. Filemu tidak berubah. Coba batalkan perubahan terakhir, lalu download lagi.' }); }
}
