import type { CellStyle, Patch, Scalar, SetCell } from '../xlsx/patch/types';
import { a1, colName, parseRef, rangeA1 } from '../xlsx/ref';
import { isBlank, isDateFormat, parseNumber } from '../detect/values';
import { xfIndex } from '../detect/table';
import { hasWords } from './shared';
import { Ctx, HEAVY_ROWS, HUGE_ROWS, UserError } from './ctx';
import type { ActionDef, Field, Input, Issue, OutCell } from './types';

export type Dest = { type: 'auto' } | { type: 'over' } | { type: 'sheet' } | /** Kolom berjudul yang masih kosong. */ { type: 'col'; c: number } | { type: 'cell'; sheet: string; r: number; c: number };
export interface Plan { patches: Patch[]; marks: { sheet: string; r1: number; c1: number; r2: number; c2: number }[]; formulas: string[]; where: string; values: boolean; count: number; truncated?: string; /** Nama tiap hasil kalau aksinya menghasilkan beberapa angka saja. */ labels?: string[] }

export function defaults(a: { fields: Record<string, Field> }, c: Ctx): Input {
  const used = new Set<number>(), out: Input = {};
  for (const [k, f] of Object.entries(a.fields)) {
    if (f.kind === 'col') {
      const cols = (f.from === 'other' ? c.other : c.table)?.columns ?? []; const ok = cols.filter((x) => fits(x.type, f.type) && x.filled);
      // Dua kolom yang cocok berarti harus user yang memilih, kecuali namanya menunjuk jelas
      const hit = (f.match && ok.find((x) => f.match!.test(x.name) && !used.has(x.c))) ?? (ok.length === 1 && !f.optional && f.from !== 'other' ? ok[0] : undefined);
      out[k] = hit?.c ?? null; if (hit && f.from !== 'other') used.add(hit.c);
    } else if (f.kind === 'cols') out[k] = f.all ? (f.from === 'other' ? c.other : c.table)!.columns.filter((x) => fits(x.type, f.type)).map((x) => x.c) : [];
    else if (f.kind === 'num') out[k] = f.value ?? null;
    else if (f.kind === 'text' || f.kind === 'formula' || f.kind === 'arg') out[k] = f.value ?? '';
    else if (f.kind === 'choice') out[k] = f.value ?? f.options[0]![0];
    else if (f.kind === 'conds') out[k] = [{ c: null, op: '=', v: '' }];
    else if (f.kind === 'levels') out[k] = f.value.map((x) => ({ ...x }));
    else if (f.kind === 'weights') out[k] = f.value(c);
    else if (f.kind === 'pairs') out[k] = [{ from: '', to: '' }];
    else if (f.kind === 'date') out[k] = f.value === 'today' ? c.today.toISOString().slice(0, 10) : '';
    else if (f.kind === 'sheets') out[k] = c.src.sheets().filter((s) => !c.src.data(s)?.hidden);
    else if (f.kind === 'table') out[k] = c.other?.sheet ?? ''; else out[k] = [];
  }
  return pairColumns(a, out, c);
}
/** Isi kolom tabel lain yang namanya sama dengan kolom pasangannya. */
export function pairColumns(a: { fields: Record<string, Field> }, i: Input, c: Ctx): Input {
  for (const [k, f] of Object.entries(a.fields)) if (f.kind === 'col' && f.same && c.other && i[k] === null && i[f.same] !== null && i[f.same] !== undefined) {
    const name = c.table.columns.find((x) => x.c === i[f.same!])?.name.toLowerCase(); i[k] = c.other.columns.find((x) => x.name && x.name.toLowerCase() === name)?.c ?? null;
  }
  return i;
}
export const fits = (t: string, want?: string) => !want || want === 'text' || t === want || t === 'empty';

/** Isian yang belum lengkap, dalam urutan kalimat. */
export function missing(a: { fields: Record<string, Field> }, i: Input): string[] {
  return Object.entries(a.fields).filter(([k, f]) => {
    if (f.optional || (f.when && !f.when(i))) return false; const v = i[k];
    if (f.kind === 'col') return v === null || v === undefined;
    if (f.kind === 'cols') return !v || v.length < (f.min ?? 1);
    if (f.kind === 'num') return typeof v !== 'number' || !Number.isFinite(v);
    if (f.kind === 'conds') return !v.length || v.some((x: any) => x.c === null || (x.v === '' && x.op !== 'empty' && x.op !== 'filled'));
    if (f.kind === 'levels') return !v.length || v.some((x: any, n: number) => x.label === '' || (n < v.length - 1 && !/^-?[\d.,]+$/.test(x.min)));
    if (f.kind === 'weights') return v.length < 2 || v.some((x: any) => x.c === null || x.w === null);
    if (f.kind === 'pairs') return !v.length || v.some((x: any) => x.from === '');
    if (f.kind === 'text') return !f.space && v === ''; if (f.kind === 'sheets') return v.length < 2; if (f.kind === 'dates') return false;
    return v === '' || v === null || v === undefined;
  }).map(([k]) => k);
}

/** Masalah data yang berlaku untuk semua aksi: angka atau tanggal yang tersimpan sebagai teks, merge, dan batas isian. */
export function check(a: ActionDef, i: Input, c: Ctx): Issue[] {
  const out: Issue[] = [];
  for (const [k, f] of Object.entries(a.fields)) {
    if (f.when && !f.when(i)) continue;
    if (f.kind === 'col' && typeof i[k] === 'string') {
      const cells = c.cellsIn(i[k]), asText = cells.filter((x) => typeof x.v === 'string' && (parseNumber(x.v, 'id') ?? parseNumber(x.v, 'en')) !== null);
      if (f.type === 'number' && !cells.some((x) => typeof x.v === 'number')) out.push({ level: 'error', field: k, text: `Tidak ada angka di sel ${i[k]}.${asText.length ? ' Angkanya tersimpan sebagai teks. Ubah dulu lewat "Ubah teks jadi angka".' : ' Blok sel yang berisi angka.'}` });
      else if (f.type === 'number' && asText.length) out.push({ level: 'warn', field: k, text: `${asText.length.toLocaleString('id-ID')} angka di sel ${i[k]} tersimpan sebagai teks, jadi tidak ikut dihitung. Ubah dulu lewat "Ubah teks jadi angka".` });
    }
    const type = f.kind === 'weights' ? 'number' : f.kind === 'col' || f.kind === 'cols' ? f.type : undefined, far = 'from' in f && f.from === 'other';
    if (type && type !== 'text') for (const n of f.kind === 'col' ? [i[k]] : f.kind === 'weights' ? i[k].map((x: any) => x.c) : (i[k] ?? [])) {
      const t = far ? c.other : c.table; const col = t?.columns.find((x) => x.c === n); if (!col) continue; const sheet = t!.sheet;
      if (f.kind === 'weights' && col.textNumbers && !hasWords(c, n)) continue;
      if (type === 'number' && col.textNumbers) out.push({ level: 'warn', field: k, text: `${col.textNumbers.toLocaleString('id-ID')} sel di kolom ${col.label} tersimpan sebagai teks, jadi tidak ikut dihitung.${col.numStyle === 'ambiguous' ? ` Contohnya "${firstText(c, sheet, t!, col.c)}". Titik di situ artinya apa?` : ''}`, fixes: col.numStyle === 'ambiguous' ? [{ label: 'Titik pemisah ribuan', run: { type: 'toNumber', c: n, style: 'id', sheet } }, { label: 'Titik tanda desimal', run: { type: 'toNumber', c: n, style: 'en', sheet } }] : [{ label: 'Ubah jadi angka', run: { type: 'toNumber', c: n, style: col.numStyle, sheet } }] });
      else if (type === 'number' && (col.type === 'text' || col.type === 'bool')) out.push({ level: 'warn', field: k, text: `Kolom ${col.label} isinya bukan angka. Hasilnya bisa 0 atau error.` });
      if (type === 'date' && col.textDates) { const s = firstText(c, sheet, t!, col.c); out.push({ level: 'warn', field: k, text: `${col.textDates.toLocaleString('id-ID')} tanggal di kolom ${col.label} tersimpan sebagai teks, misalnya "${s}".`, fixes: col.dateOrder === 'ambiguous' ? [{ label: 'Hari dulu, baru bulan', run: { type: 'toDate', c: n, order: 'dmy', sheet } }, { label: 'Bulan dulu, baru hari', run: { type: 'toDate', c: n, order: 'mdy', sheet } }] : [{ label: 'Ubah jadi tanggal', run: { type: 'toDate', c: n, order: col.dateOrder === 'mdy' ? 'mdy' : 'dmy', sheet } }] }); }
      else if (type === 'date' && col.type !== 'date') out.push({ level: 'warn', field: k, text: `Kolom ${col.label} sepertinya bukan tanggal.` });
    }
    if (f.kind === 'num' && typeof i[k] === 'number') { if (f.min !== undefined && i[k] < f.min) out.push({ level: 'error', field: k, text: `${f.label} minimal ${f.min}.` }); if (f.max !== undefined && i[k] > f.max) out.push({ level: 'error', field: k, text: `${f.label} maksimal ${f.max}.` }); if (f.int && i[k] % 1) out.push({ level: 'error', field: k, text: `${f.label} harus angka bulat.` }); }
  }
  if (c.table.merged) out.push({ level: 'warn', text: 'Ada sel gabungan di dalam tabel. Excel hanya menyimpan isinya di sel pertama, jadi sel lainnya terbaca kosong.', fixes: [{ label: 'Isi ulang di sheet baru', run: { type: 'unmerge' } }] });
  return [...out, ...(a.validate?.(i, c) ?? [])];
}
const firstText = (c: Ctx, sheet: string, t: { r1: number; r2: number }, col: number) => { for (let r = t.r1; r <= t.r2; r++) { const v = c.val(r, col, sheet); if (typeof v === 'string' && /\d[./,-]\d/.test(v)) return v; } return ''; };

export const sheetName = (c: Ctx, want: string, taken: string[] = []) => { const all = new Set([...c.src.sheets(), ...taken].map((s) => s.toLowerCase())); const base = want.replace(/[[\]:*?/\\]/g, ' ').replace(/\s+/g, ' ').replace(/^'+|'+$/g, '').trim().slice(0, 28) || 'Hasil'; let n = base; for (let k = 2; all.has(n.toLowerCase()); k++) n = `${base.slice(0, 27 - String(k).length)} ${k}`; return n; };

/** Kolom kosong pertama di kanan tabel yang bisa memuat n kolom. */
export function freeColumn(c: Ctx, n: number, gap = 0): number { const t = c.table; for (let x = t.c2 + 1 + gap; ; x++) { let ok = true; for (let k = 0; k < n && ok; k++) for (let r = t.header; r <= t.r2 && ok; r++) if (!isBlank(c.val(r, x + k)) || c.cell(r, x + k)?.f) ok = false; if (ok) return x; } }

export function plan(a: ActionDef, i: Input, c: Ctx, dest: Dest = { type: 'auto' }): Plan {
  if (c.n < 1) throw new UserError('Tabelnya belum punya baris data di bawah header.');
  const out = a.build(i, c), t = c.table, P: Plan = { patches: [], marks: [], formulas: [], where: '', values: typeof a.values === 'function' ? a.values(i, c) : !!a.values, count: 0 };
  const style = (o: OutCell): CellStyle | undefined => { const s: CellStyle = { base: o.xf ?? 0 }; if (o.fmt) s.numFmt = o.fmt; if (o.bold) s.bold = true; return o.fmt || o.bold || o.xf ? s : undefined; };
  const put = (sheet: string, r: number, k: number, o: OutCell) => {
    const st = style(o), pre = !!o.pre && c.n > HEAVY_ROWS;
    if (o.f) P.formulas.push(o.f);
    P.patches.push({ type: 'setCell', sheet, r, c: k, ...(o.f ? { f: o.f } : {}), ...(o.v !== undefined && (!o.f || pre) ? { v: o.v } : {}), ...(st ? { style: st } : {}), ...(pre ? { precomputed: true } : {}), ...(o.spill ? { spill: { rows: 1, cols: 1 } } : {}) });
  };
  const newSheet = (want: string, taken: string[], rows: OutCell[][], widths?: number[]) => { const name = sheetName(c, want, taken); P.patches.push({ type: 'addSheet', name }); rows.forEach((row, r) => row.forEach((o, k) => { if (o.f || !isBlank(o.v) || o.xf || o.fmt) put(name, r, k, o); })); const W = Math.max(0, ...rows.map((r) => r.length)); for (let k = 0; k < W; k++) P.patches.push({ type: 'setColumnWidth', sheet: name, c: k, px: widths?.[k] ?? fitWidth(rows.map((r) => r[k])) }); P.marks.push({ sheet: name, r1: 0, c1: 0, r2: Math.max(0, rows.length - 1), c2: Math.max(0, W - 1) }); return name; };

  if (out.kind === 'sheet') { const names: string[] = []; for (const s of out.sheets) names.push(newSheet(s.name, names, s.rows, s.widths)); P.where = names.length === 1 ? `sheet baru "${names[0]}"` : `${names.length} sheet baru`; P.count = out.sheets.reduce((n, s) => n + s.rows.length - 1, 0); }
  else if (out.kind === 'below') { out.row.forEach((o, k) => { if (o.f || !isBlank(o.v)) put(t.sheet, out.at, t.c1 + k, o); else P.patches.push({ type: 'setCell', sheet: t.sheet, r: out.at, c: t.c1 + k, v: null, style: { base: o.xf ?? 0, bold: true } }); }); P.marks.push({ sheet: t.sheet, r1: out.at, r2: out.at, c1: t.c1, c2: t.c2 }); P.where = `baris ${out.at + 1}`; P.count = 1; }
  else if (out.kind === 'cells') {
    P.labels = out.items.map((o) => o.label);
    const n = out.items.length; const lone = dest.type === 'cell' && n === 1;
    if (dest.type === 'sheet') P.where = `sheet baru "${newSheet(a.label, [], out.items.map((o) => [{ v: o.label }, { ...o, ...(o.f ? { f: o.f.replace(/\{(\d+)\}/g, (_, n) => a1(+n, 1)) } : {}) }]))}"`;
    else {
      let sheet = t.sheet, r = t.header, k: number;
      const areas = Object.entries(a.fields).flatMap(([q, f]) => (f.kind === 'col' && typeof i[q] === 'string' ? [parseRef(i[q])] : [])), inArea = (y: number, x: number) => areas.some((z) => y >= z.r1 && y <= z.r2 && x >= z.c1 && x <= z.c2), busy = (y: number, x: number) => !isBlank(c.val(y, x, sheet)) || !!c.cell(y, x, sheet)?.f;
      if (dest.type === 'cell') { ({ sheet, r, c: k } = dest); } else { k = t.c2 + 2; for (let tries = 0; ; tries++) { let free = true; for (let y = r; y < r + n && free; y++) for (const x of [k, k + 1]) if (busy(y, x) || inArea(y, x)) free = false; if (free) break; if (tries < 40) r++; else { r = t.header; k += 3; tries = 0; } } }
      if (dest.type === 'cell') for (let y = r; y < r + n; y++) for (let x = k; x <= (lone ? k : k + 1); x++) {
        if (sheet === t.sheet && inArea(y, x)) throw new UserError(`Sel ${a1(y, x)} ikut dihitung, jadi hasilnya tidak bisa ditaruh di situ. Pilih sel kosong di luar blok.`);
        if (busy(y, x)) throw new UserError(lone ? `Sel ${a1(y, x)} sudah ada isinya. Pilih sel kosong.` : `Hasilnya butuh ${n} baris dan 2 kolom kosong mulai dari ${a1(r, k)}, tapi ${a1(y, x)} sudah ada isinya. Pilih tempat lain.`);
      }
      out.items.forEach((o, y) => { if (!lone) put(sheet, r + y, k, { v: o.label }); const vc = lone ? k : k + 1; put(sheet, r + y, vc, { ...o, ...(o.f ? { f: o.f.replace(/\{(\d+)\}/g, (_, m) => a1(r + +m, vc)) } : {}) }); });
      if (!lone && dest.type !== 'cell') P.patches.push({ type: 'setColumnWidth', sheet, c: k, px: fitWidth(out.items.map((o) => ({ v: o.label }))) });
      P.marks.push({ sheet, r1: r, r2: r + n - 1, c1: k, c2: lone ? k : k + 1 }); P.where = `sel ${rangeA1({ r1: r, r2: r + n - 1, c1: lone ? k : k + 1, c2: lone ? k : k + 1 })}`;
    }
    P.count = n;
  } else {
    const heavy = c.n > HEAVY_ROWS;
    if (dest.type === 'over' && a.over) {
      const src = i[a.over] as number, o = out.columns[0]!; if (!o.v) throw new UserError('Aksi ini tidak bisa menimpa kolom asal.');
      for (const r of c.rows) { const v = o.v(r), cur = c.fmt(r, src), fmt = o.fmt && o.fmt !== 'General' ? o.fmt : undefined; P.patches.push({ type: 'setCell', sheet: t.sheet, r, c: src, v, ...(fmt && fmt !== cur ? { style: { base: xfIndex(c.cell(r, src)?.s), numFmt: fmt } } : {}) }); }
      P.marks.push({ sheet: t.sheet, r1: t.r1, r2: t.r2, c1: src, c2: src }); P.where = `kolom ${colName(src)}, menimpa isi lama`; P.values = true;
    } else {
      const own = dest.type === 'col' && out.columns.length === 1, k0 = own ? dest.c : freeColumn(c, out.columns.length); const hx = xfIndex(c.cell(t.header, t.c2)?.s);
      if (own && c.rows.some((r) => !isBlank(c.val(r, k0)) || c.cell(r, k0)?.f)) throw new UserError(`Kolom ${c.name(k0)} sudah ada isinya. Pilih kolom baru.`);
      const near = own ? k0 : t.c2;
      out.columns.forEach((o, j) => {
        const k = k0 + j; if (!own) P.patches.push({ type: 'setCell', sheet: t.sheet, r: t.header, c: k, v: o.title, style: { base: hx } }); const fast = !!o.v && ((heavy && !!o.heavy) || c.n > HUGE_ROWS); let shown = false;
        for (const r of c.rows) { const nb = xfIndex(c.cell(r, near)?.s), cur = c.fmt(r, near) ?? 'General', want = o.fmt ?? 'General', st: CellStyle = { base: nb, ...(want !== cur ? { numFmt: want } : {}) }; const f = o.f?.(r, k); if (f && !shown) { P.formulas.push(f); shown = true; } const p: SetCell = { type: 'setCell', sheet: t.sheet, r, c: k, style: st }; if (f) p.f = f; if (!f || fast) p.v = o.v!(r); if (fast) p.precomputed = true; P.patches.push(p); }
        P.patches.push({ type: 'setColumnWidth', sheet: t.sheet, c: k, px: own ? (c.src.data(t.sheet)?.columnData?.[k]?.w ?? c.src.data(t.sheet)?.defaultColumnWidth ?? 64) : o.width ?? Math.max(fitWidth([{ v: o.title, bold: true }]), o.fmt && isDateFormat(o.fmt) ? 90 : 80) });
      });
      P.marks.push({ sheet: t.sheet, r1: own ? t.r1 : t.header, r2: t.r2, c1: k0, c2: k0 + out.columns.length - 1 }); P.where = own ? `kolom ${c.name(k0)} yang tadinya kosong` : out.columns.length === 1 ? `kolom ${colName(k0)}` : `kolom ${colName(k0)} sampai ${colName(k0 + out.columns.length - 1)}`;
    }
    P.count = c.n;
  }
  return P;
}
function fitWidth(cells: (OutCell | undefined)[]): number { let n = 0; for (const o of cells.slice(0, 500)) { if (!o) continue; const v: Scalar | undefined = o.v; n = Math.max(n, o.f ? 11 : typeof v === 'number' ? (isDateFormat(o.fmt) ? 10 : Math.min(14, String(v).length + 3)) : String(v ?? '').length * (o.bold ? 1.08 : 1)); } return Math.round(Math.min(320, Math.max(64, n * 7.2 + 14))); }
