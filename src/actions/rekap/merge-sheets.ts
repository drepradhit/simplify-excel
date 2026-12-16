import { isBlank } from '../../detect/values';
import { action } from '../types';
import type { OutCell } from '../types';

export default action({
  id: 'merge-sheets', category: 'rekap', label: 'Gabungkan beberapa sheet jadi satu', keywords: ['vstack', 'append', 'konsolidasi', 'satukan sheet', 'gabung bulan'],
  sentence: 'Gabungkan isi {sheet} jadi satu tabel', output: 'sheet', values: true, fields: { sheet: { kind: 'sheets', label: 'Sheet yang digabung' } },
  build: (i, c) => {
    const T = (i.sheet as string[]).map((s) => c.tableOn(s)).filter((t) => t !== null), names: string[] = [], pos = new Map<string, number>();
    for (const t of T) for (const k of t.columns) { const q = (k.name || k.label).toLowerCase(); if (!pos.has(q)) { pos.set(q, names.length); names.push(k.name || k.label); } }
    const rows: OutCell[][] = [[...names, 'Asal sheet'].map((v) => ({ v, bold: true }))];
    for (const t of T) for (const r of c.rowsOf(t)) { const row: OutCell[] = Array.from({ length: names.length + 1 }, () => ({})); for (const k of t.columns) { const at = pos.get((k.name || k.label).toLowerCase())!; if (isBlank(row[at]!.v)) row[at] = c.copy(r, k.c, t.sheet); } row[names.length] = { v: t.sheet }; rows.push(row); }
    return { kind: 'sheet', sheets: [{ name: 'Gabungan', rows }] };
  },
  validate: (i, c) => { const none = (i.sheet as string[]).filter((s) => !c.tableOn(s)); const T = (i.sheet as string[]).map((s) => c.tableOn(s)).filter((t) => t !== null), all = T.map((t) => new Set(t.columns.map((k) => (k.name || k.label).toLowerCase()))), odd = [...new Set(all.flatMap((s) => [...s]))].filter((n) => !all.every((s) => s.has(n))); return [...(none.length ? [{ level: 'warn' as const, field: 'sheet', text: `${none.join(', ')} tidak punya tabel, jadi dilewati.` }] : []), ...(odd.length ? [{ level: 'warn' as const, field: 'sheet', text: `Kolom ini tidak ada di semua sheet, jadi sebagian kosong: ${odd.slice(0, 5).join(', ')}.` }] : [])]; },
  explain: (i) => `Menumpuk baris dari ${i.sheet.length} sheet. Kolom dicocokkan dari namanya, dan kolom terakhir mencatat asal sheet.`,
});
