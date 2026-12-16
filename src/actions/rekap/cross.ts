import { colName } from '../ctx';
import { RE, anyCol, groupIssues, numCol } from '../shared';
import { fromSerial, toSerial } from '../../detect/values';
import { action } from '../types';
import type { Ctx } from '../ctx';
import type { OutCell } from '../types';
import type { Scalar } from '../../xlsx/patch/types';

type Axis = { title: string; items: { v: Scalar; fmt?: string }[]; crit: (cell: string) => string };
function axis(c: Ctx, col: number): Axis {
  const X = c.X(col);
  if (c.col(col).type !== 'date') return { title: c.name(col), items: c.unique(col).map((x) => ({ v: x.v, fmt: c.fmt(x.r, col) })), crit: (a) => `${X},${a}` };
  const set = new Set(c.unique(col).flatMap((x) => { if (typeof x.v !== 'number') return []; const d = fromSerial(x.v); return [toSerial(d.y, d.m, 1)]; }));
  return { title: 'Bulan', items: [...set].sort((a, b) => a - b).map((v) => ({ v, fmt: 'mmm yyyy' })), crit: (a) => `${X},">="&${a},${X},"<"&EDATE(${a},1)` };
}
export default action({
  id: 'cross', category: 'rekap', label: 'Rekap dua arah (misalnya cabang × bulan)', keywords: ['pivot', 'pivot table', 'crosstab', 'tabulasi silang', 'matriks'],
  sentence: 'Hitung {cara} {nilai} dengan {baris} ke bawah dan {kolom} ke samping', output: 'sheet',
  fields: { cara: { kind: 'choice', label: 'Hitungan', options: [['SUMIFS', 'total'], ['AVERAGEIFS', 'rata-rata'], ['COUNTIFS', 'jumlah data']] }, nilai: numCol('Kolom angka', RE.total, { when: (i) => i.cara !== 'COUNTIFS' }), baris: anyCol('Kelompok ke bawah', RE.group), kolom: anyCol('Kelompok ke samping') },
  validate: (i, c) => { if (i.baris === null || i.kolom === null) return []; if (i.baris === i.kolom) return [{ level: 'error', field: 'kolom', text: 'Pilih dua kolom yang berbeda.' }]; const n = axis(c, i.kolom).items.length; return n > 200 ? [{ level: 'error', field: 'kolom', text: `${c.name(i.kolom)} punya ${n.toLocaleString('id-ID')} macam isi, terlalu banyak untuk ke samping. Tukar posisinya atau pilih kolom lain.` }] : groupIssues(c, i.baris, 'baris'); },
  build: (i, c) => {
    const A = axis(c, i.baris), B = axis(c, i.kolom), n = A.items.length, m = B.items.length, fmt = i.cara === 'COUNTIFS' ? '#,##0' : c.col(i.nilai).fmt, add = i.cara !== 'AVERAGEIFS', last = colName(m);
    const rows: OutCell[][] = [[{ v: A.title, bold: true }, ...B.items.map((x) => ({ ...x, bold: true })), ...(add ? [{ v: 'Total', bold: true }] : [])]];
    A.items.forEach((a, j) => { const r = j + 2; rows.push([a, ...B.items.map((_, k): OutCell => { const q = `${A.crit(`$A${r}`)},${B.crit(`${colName(k + 1)}$1`)}`; return { f: i.cara === 'COUNTIFS' ? `=COUNTIFS(${q})` : i.cara === 'SUMIFS' ? `=SUMIFS(${c.X(i.nilai)},${q})` : `=IFERROR(AVERAGEIFS(${c.X(i.nilai)},${q}),"")`, fmt }; }), ...(add ? [{ f: `=SUM(B${r}:${last}${r})`, fmt, bold: true }] : [])]); });
    if (add) rows.push([{ v: 'Total', bold: true }, ...Array.from({ length: m + 1 }, (_, k) => ({ f: `=SUM(${colName(k + 1)}2:${colName(k + 1)}${n + 1})`, fmt, bold: true }))]);
    return { kind: 'sheet', sheets: [{ name: `${A.title} x ${B.title}`, rows }] };
  },
  explain: (i, c) => `Tiap sel menghitung baris yang cocok dengan ${c.name(i.baris)} di kiri dan ${c.name(i.kolom)} di atasnya.${[i.baris, i.kolom].some((k) => c.col(k).type === 'date') ? ' Tanggal dikelompokkan per bulan.' : ''}`,
});
