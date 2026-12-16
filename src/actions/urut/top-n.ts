import { colName } from '../ctx';
import { RE, numCol } from '../shared';
import { action } from '../types';
import type { OutCell } from '../types';

export default action({
  id: 'top-n', category: 'urut', label: 'Ambil 10 teratas atau terbawah', keywords: ['large', 'small', 'top 10', 'ranking', 'terlaris', 'tertinggi'],
  sentence: 'Ambil {n} baris dengan {kolom} {arah}', output: 'sheet', minExcel: '2010',
  fields: { n: { kind: 'num', label: 'Jumlah baris', value: 10, min: 1, max: 1000, int: true }, kolom: numCol('Kolom angka', RE.total), arah: { kind: 'choice', label: 'Arah', options: [['LARGE', 'terbesar'], ['SMALL', 'terkecil']] } },
  build: (i, c) => {
    const cols = c.t.columns, nums = c.rows.filter((r) => typeof c.val(r, i.kolom) === 'number').length, n = Math.min(i.n, nums), K = colName(cols.findIndex((k) => k.c === i.kolom) + 1), X = c.X(i.kolom);
    const rows: OutCell[][] = [[{ v: 'Peringkat', bold: true }, ...cols.map((k) => c.header(k.c))]];
    for (let j = 1; j <= n; j++) { const r = j + 1, pos = `AGGREGATE(15,6,(ROW(${X})-${c.t.r1})/(${X}=$${K}${r}),COUNTIF($${K}$2:$${K}${r},$${K}${r}))`; rows.push([{ v: j }, ...cols.map((k): OutCell => { const g = `INDEX(${c.X(k.c)},${pos})`; return { f: k.c === i.kolom ? `=${i.arah}(${X},$A${r})` : k.filled < c.n ? `=IF(${g}="","",${g})` : `=${g}`, fmt: k.fmt }; })]); }
    return { kind: 'sheet', sheets: [{ name: `${i.n} ${c.name(i.kolom)} ${i.arah === 'LARGE' ? 'teratas' : 'terbawah'}`, rows }] };
  },
  validate: (i, c) => { if (i.kolom === null) return []; const n = c.rows.filter((r) => typeof c.val(r, i.kolom) === 'number').length; return n < i.n ? [{ level: 'warn', field: 'n', text: `Cuma ada ${n} baris yang berisi angka.` }] : []; },
  explain: (i, c) => `Mencari ${i.n} angka ${c.name(i.kolom)} paling ${i.arah === 'LARGE' ? 'besar' : 'kecil'}, lalu mengambil kolom lain dari baris yang sama. Nilai yang seri tetap muncul semua.`,
});
