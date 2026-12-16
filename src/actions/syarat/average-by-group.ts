import { RE, anyCol, groupIssues, groupSheet, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'average-by-group', category: 'syarat', label: 'Rata-rata per kelompok', keywords: ['averageif', 'averageifs', 'rata rata tiap', 'rerata per'],
  sentence: 'Hitung rata-rata {nilai} untuk tiap {kelompok}', fields: { nilai: numCol('Kolom angka'), kelompok: anyCol('Kolom kelompok', RE.group) }, output: 'sheet',
  validate: (i, c) => groupIssues(c, i.kelompok, 'kelompok'),
  build: (i, c) => ({ kind: 'sheet', sheets: [groupSheet(c, `Rata-rata per ${c.name(i.kelompok)}`, i.kelompok, [{ title: `Rata-rata ${c.name(i.nilai)}`, fmt: c.col(i.nilai).fmt ?? '#,##0.00', f: (k) => `=IFERROR(AVERAGEIFS(${c.X(i.nilai)},${c.X(i.kelompok)},${k}),"")` }])] }),
  explain: (i, c) => `Rata-rata ${c.name(i.nilai)} dari baris yang ${c.name(i.kelompok)}-nya sama.`,
});
