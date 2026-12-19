import { useEffect, useId, useState, type ReactNode } from 'react';
import { arm, getState, openSecond, otherTable, setInput, source, tableSheets, useSession } from '../app/session';
import { display, scalar, type Column, type Table } from '../detect/table';
import { isBlank, keyOf, parseNumber } from '../detect/values';
import { OP_LABELS } from '../actions/ctx';
import type { Cond, Field, Level, Op, Pair, Weight } from '../actions/types';
import { evenly, weightSum } from '../actions/hitung/weighted';
import { Combobox, type Option } from './Combobox';
import { Icon } from './icons';

export const colOptions = (t: Table | null, want?: string): Option[] => {
  const ok = (k: Column) => !want || want === 'text' || k.type === want;
  return (t?.columns ?? []).map((k) => ({ id: String(k.c), label: k.label, hint: k.samples.join(', ') || 'kosong', fit: ok(k) })).sort((a, b) => +b.fit - +a.fit).map(({ fit, ...o }) => ({ ...o, group: want ? (fit ? 'Cocok untuk isian ini' : 'Kolom lain') : undefined }));
};
export const fmtNum = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 10 });
/** Angka diketik gaya Indonesia. "1.500" berarti seribu lima ratus, "2.5" tetap dua setengah. */
export const readNum = (s: string): number | null => { const t = s.trim(); return t === '' ? null : (parseNumber(t, 'id') ?? parseNumber(t, 'en')); };

function NumInput({ value, onChange, label, suffix, warn }: { value: number | null; onChange: (n: number | null) => void; label: string; suffix?: string; warn?: boolean }) {
  const [t, setT] = useState(value === null ? '' : fmtNum(value)), [bad, setBad] = useState(false);
  useEffect(() => { setT((cur) => (readNum(cur) === value ? cur : value === null ? '' : fmtNum(value))); }, [value]);
  return (
    <span className={`field${warn || bad ? ' warn' : ''}`}>
      <input inputMode="decimal" aria-label={label} aria-invalid={bad || undefined} value={t} size={Math.max(4, t.length + 1)} placeholder="0"
        onChange={(e) => { const s = e.target.value, n = readNum(s); setT(s); setBad(s.trim() !== '' && n === null); onChange(n); }} onBlur={() => { const n = readNum(t); if (n !== null) setT(fmtNum(n)); }} />
      {suffix && <span>{suffix}</span>}
    </span>
  );
}
const TextInput = ({ value, onChange, label, placeholder, list, type, warn, min = 7 }: { value: string; onChange: (s: string) => void; label: string; placeholder?: string; list?: string; type?: string; warn?: boolean; min?: number }) => (
  <span className={`field${warn ? ' warn' : ''}`}><input type={type ?? 'text'} aria-label={label} value={value} placeholder={placeholder} list={list} size={type ? undefined : Math.min(24, Math.max(min, value.length + 1, (placeholder?.length ?? 0) + 1))} onChange={(e) => onChange(e.target.value)} /></span>
);
const Remove = ({ label, onClick }: { label: string; onClick: () => void }) => <button type="button" className="icon-btn" aria-label={label} onClick={onClick}><Icon name="close" /></button>;
const Add = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => <button type="button" className="link" onClick={onClick}><Icon name="plus" />{children}</button>;

/** Isi kolom yang sudah ada di data, untuk disarankan saat mengetik. */
function known(t: Table, c: number, max = 40): string[] {
  const d = source.data(t.sheet), seen = new Map<string, string>(); if (!d) return [];
  for (let r = t.r1; r <= t.r2 && seen.size < max; r++) { const x = d.cellData?.[r]?.[c], v = scalar(x), k = keyOf(v); if (!isBlank(v) && !seen.has(k)) seen.set(k, typeof v === 'number' ? fmtNum(v) : display(v)); }
  return [...seen.values()];
}
function Suggest({ id, table, c }: { id: string; table: Table; c: number | null }) { const [v, setV] = useState<string[]>([]); useEffect(() => setV(c === null ? [] : known(table, c)), [table, c]); return <datalist id={id}>{v.map((x) => <option key={x} value={x} />)}</datalist>; }

function Conds({ value, set, table }: { value: Cond[]; set: (v: Cond[]) => void; table: Table }) {
  const id = useId(), edit = (i: number, p: Partial<Cond>) => set(value.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <span className="rows">
      {value.map((k, i) => { const col = table.columns.find((x) => x.c === k.c), numeric = col?.type === 'number' || col?.type === 'date', ops = (Object.keys(OP_LABELS) as Op[]).filter((o) => numeric ? !['contains', 'starts', 'ends'].includes(o) : !['>', '>=', '<', '<='].includes(o)); return (
        <span className="row" key={i}>
          <Combobox inline label={`Kolom syarat ${i + 1}`} placeholder="pilih kolom" options={colOptions(table)} value={k.c === null ? null : String(k.c)} onPick={(c) => edit(i, { c: +c, op: '=', v: '' })} />
          <Combobox inline label={`Syarat ${i + 1}`} placeholder="syarat" options={ops.map((o) => ({ id: o, label: OP_LABELS[o] }))} value={k.op} onPick={(op) => edit(i, { op: op as Op })} />
          {k.op !== 'empty' && k.op !== 'filled' && <TextInput label={`Nilai syarat ${i + 1}`} type={col?.type === 'date' ? 'date' : undefined} value={k.v} placeholder={col?.type === 'number' ? 'angka' : 'isi'} list={`${id}-${i}`} onChange={(v) => edit(i, { v })} />}
          {value.length > 1 && <Remove label={`Hapus syarat ${i + 1}`} onClick={() => set(value.filter((_, j) => j !== i))} />}
          <Suggest id={`${id}-${i}`} table={table} c={k.c} />
        </span>
      ); })}
      <Add onClick={() => set([...value, { c: null, op: '=', v: '' }])}>Tambah syarat</Add>
    </span>
  );
}
function Levels({ value, set }: { value: Level[]; set: (v: Level[]) => void }) {
  const edit = (i: number, p: Partial<Level>) => set(value.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <span className="rows">
      {value.map((l, i) => (
        <span className="row" key={i}>
          {i < value.length - 1 ? <>minimal <TextInput label={`Batas ${i + 1}`} min={4} value={l.min} placeholder="0" onChange={(min) => edit(i, { min })} /></> : <>selain itu</>} jadi <TextInput label={`Label ${i + 1}`} min={5} value={l.label} placeholder="label" onChange={(label) => edit(i, { label })} />
          {value.length > 2 && i < value.length - 1 && <Remove label={`Hapus tingkat ${i + 1}`} onClick={() => set(value.filter((_, j) => j !== i))} />}
        </span>
      ))}
      <Add onClick={() => set([...value.slice(0, -1), { min: '', label: '' }, value.at(-1)!])}>Tambah tingkat</Add>
    </span>
  );
}
function Pairs({ value, set, table, col }: { value: Pair[]; set: (v: Pair[]) => void; table: Table; col: number | null }) {
  const edit = (i: number, p: Partial<Pair>) => set(value.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const fill = () => { const have = new Map(value.map((p) => [p.from.toLowerCase(), p])); set([...value.filter((p) => p.from), ...known(table, col!, 60).filter((k) => !have.has(k.toLowerCase())).map((from) => ({ from, to: '' }))]); };
  return (
    <span className="rows">
      {value.map((p, i) => <span className="row" key={i}><TextInput label={`Kode ${i + 1}`} min={4} value={p.from} placeholder="kode" onChange={(from) => edit(i, { from })} /> jadi <TextInput label={`Keterangan ${i + 1}`} value={p.to} placeholder="keterangan" onChange={(to) => edit(i, { to })} />{value.length > 1 && <Remove label={`Hapus kode ${i + 1}`} onClick={() => set(value.filter((_, j) => j !== i))} />}</span>)}
      <span className="row"><Add onClick={() => set([...value, { from: '', to: '' }])}>Tambah kode</Add>{col !== null && col !== undefined && <button type="button" className="link" onClick={fill}>Isi dari data</button>}</span>
    </span>
  );
}
function Weights({ value, set, table }: { value: Weight[]; set: (v: Weight[]) => void; table: Table }) {
  const edit = (i: number, p: Partial<Weight>) => set(value.map((x, j) => (j === i ? { ...x, ...p } : x))), sum = weightSum(value);
  return (
    <span className="rows">
      {value.map((x, i) => (
        <span className="row weight" key={i}>
          <Combobox inline label={`Nilai ${i + 1}`} placeholder="pilih kolom" options={colOptions(table, 'number')} value={x.c === null ? null : String(x.c)} onPick={(c) => edit(i, { c: +c })} />
          <NumInput label={`Bobot ${i + 1}`} suffix="%" value={x.w} warn={sum !== 100} onChange={(w) => edit(i, { w })} />
          {value.length > 2 && <Remove label={`Hapus nilai ${i + 1}`} onClick={() => set(value.filter((_, j) => j !== i))} />}
        </span>
      ))}
      <span className="row weight-sum"><span>Jumlah bobot</span><b className={sum === 100 ? '' : 'bad'}>{fmtNum(sum)}%</b></span>
      <span className="row"><Add onClick={() => set([...value, { c: null, w: null }])}>Tambah nilai</Add><button type="button" className="link" onClick={() => set(evenly(value.map((x) => x.c)))}>Bagi rata</button></span>
    </span>
  );
}
function Dates({ value, set }: { value: string[]; set: (v: string[]) => void }) {
  return <span className="rows">{value.map((x, i) => <span className="row" key={i}><TextInput type="date" label={`Tanggal libur ${i + 1}`} value={x} onChange={(v) => set(value.map((y, j) => (j === i ? v : y)))} /><Remove label={`Hapus tanggal libur ${i + 1}`} onClick={() => set(value.filter((_, j) => j !== i))} /></span>)}<Add onClick={() => set([...value, ''])}>Tambah tanggal</Add></span>;
}
export function pickFile(accept: string, then: (f: File) => void) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => i.files?.[0] && then(i.files[0]); i.click(); }
export const ACCEPT = '.xlsx,.xlsm,.csv,.tsv,.xls';

export function FieldControl({ name, field: f }: { name: string; field: Field }) {
  const s = useSession(), v = s.input[name], set = (x: unknown) => setInput({ [name]: x }), warn = s.issues.some((x) => x.field === name && x.level === 'error'), id = useId();
  const onOpen = () => arm(name), table = s.table!;
  switch (f.kind) {
    case 'col': { const t = f.from === 'other' ? otherTable() : table; return <span onFocus={onOpen}><Combobox inline warn={warn} label={f.label} placeholder={f.label.toLowerCase()} options={[...(f.optional ? [{ id: '', label: 'tidak dipakai' }] : []), ...(typeof v === 'string' ? [{ id: v, label: `sel ${v}`, hint: 'yang diblok di grid' }] : []), ...colOptions(t, f.type)]} value={v === null || v === undefined ? null : String(v)} onPick={(x) => x !== v && set(x === '' ? null : +x)} onOpen={onOpen} /></span>; }
    case 'cols': { const t = f.from === 'other' ? otherTable() : table, cur = (v ?? []) as number[], names = cur.map((x) => t?.columns.find((k) => k.c === x)?.label ?? ''); return <span onFocus={onOpen}><Combobox inline warn={warn} label={f.label} placeholder={f.label.toLowerCase()} options={colOptions(t, f.type)} value={cur.map(String)} text={names.length > 3 ? (names.length === t?.columns.length ? 'semua kolom' : `${names.length} kolom`) : names.join(', ') || undefined} onPick={(x) => set(cur.includes(+x) ? cur.filter((k) => k !== +x) : [...cur, +x])} onOpen={onOpen} /></span>; }
    case 'num': return <NumInput label={f.label} value={v ?? null} suffix={f.suffix} warn={warn} onChange={set} />;
    case 'text': return <TextInput label={f.label} value={v ?? ''} warn={warn} placeholder={f.space ? 'kosong' : f.label.toLowerCase()} onChange={set} />;
    case 'date': return <TextInput type="date" label={f.label} value={v ?? ''} warn={warn} onChange={set} />;
    case 'choice': return <Combobox inline warn={warn} label={f.label} placeholder="pilih" options={f.options.map(([x, label]) => ({ id: x, label }))} value={v ?? null} onPick={set} />;
    case 'conds': return <Conds value={v ?? []} set={set} table={table} />;
    case 'levels': return <Levels value={v ?? []} set={set} />;
    case 'pairs': return <Pairs value={v ?? []} set={set} table={table} col={s.input.kolom ?? null} />;
    case 'weights': return <Weights value={v ?? []} set={set} table={table} />;
    case 'dates': return <Dates value={v ?? []} set={set} />;
    case 'sheets': return <Combobox inline warn={warn} label={f.label} placeholder="pilih sheet" options={s.sheets.filter((x) => !x.hidden).map((x) => ({ id: x.name, label: x.name }))} value={v ?? []} text={v?.length > 2 ? `${v.length} sheet` : undefined} onPick={(x) => set(v.includes(x) ? v.filter((y: string) => y !== x) : getState().sheets.map((y) => y.name).filter((y) => v.includes(y) || y === x))} />;
    case 'table': return <Combobox inline warn={warn} label={f.label} placeholder="pilih sheet atau file" options={tableSheets().map((x) => ({ id: x, label: `sheet ${x}` }))} value={s.other || null} onPick={set} empty="Tidak ada tabel di sheet lain." footer={(close) => <button type="button" className="menu-action" onClick={() => { close(); pickFile(ACCEPT, (x) => void openSecond(x)); }}>Ambil dari file lain</button>} />;
    case 'formula': return <textarea className="formula-input" rows={4} spellCheck={false} aria-label={f.label} value={v ?? ''} placeholder={f.hint} onChange={(e) => set(e.target.value)} />;
    case 'arg': return <span className={`field arg${s.armed === name ? ' armed' : ''}${warn ? ' warn' : ''}`}><input aria-label={f.label} value={v ?? ''} placeholder={f.hint ?? (f.optional ? 'boleh kosong' : 'kolom, sel, atau nilai')} list={id} spellCheck={false} onFocus={onOpen} onChange={(e) => set(e.target.value)} /><datalist id={id}>{table.columns.map((k) => <option key={k.c} value={`[${k.label}]`}>{k.samples.join(', ')}</option>)}</datalist></span>;
  }
}
