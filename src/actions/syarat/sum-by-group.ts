import { RE, anyCol, groupIssues, groupSheet, numCol, totalOf } from '../shared';
import { action } from '../types';

export default action({
  id: 'sum-by-group', category: 'syarat', label: 'Total per kelompok', keywords: ['sumif', 'sumifs', 'jumlah per', 'total tiap', 'total per cabang', 'rekap'],
  sentence: 'Jumlahkan {nilai} untuk tiap {kelompok}', fields: { nilai: numCol('Kolom yang dijumlahkan', RE.total), kelompok: anyCol('Kolom kelompok', RE.group) }, output: 'sheet',
  validate: (i, c) => groupIssues(c, i.kelompok, 'kelompok'),
  build: (i, c) => ({ kind: 'sheet', sheets: [groupSheet(c, `Total per ${c.name(i.kelompok)}`, i.kelompok, [{ title: `${totalOf(c.name(i.nilai))}`, fmt: c.col(i.nilai).fmt, total: true, f: (k) => `=SUMIFS(${c.X(i.nilai)},${c.X(i.kelompok)},${k})` }])] }),
  explain: (i, c) => `Menjumlahkan ${c.name(i.nilai)} dari baris yang ${c.name(i.kelompok)}-nya sama.`,
});
