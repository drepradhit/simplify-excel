import { RE, anyCol, groupIssues, groupSheet, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'max-by-group', category: 'syarat', label: 'Terbesar atau terkecil per kelompok', keywords: ['maxifs', 'minifs', 'aggregate', 'tertinggi per', 'terendah per'],
  sentence: 'Cari {nilai} {arah} untuk tiap {kelompok}', output: 'sheet', minExcel: '2010',
  fields: { nilai: numCol('Kolom angka'), arah: { kind: 'choice', label: 'Yang dicari', options: [['MAX', 'terbesar'], ['MIN', 'terkecil']] }, kelompok: anyCol('Kolom kelompok', RE.group) },
  validate: (i, c) => groupIssues(c, i.kelompok, 'kelompok'),
  build: (i, c) => { const w = i.arah === 'MAX' ? 'terbesar' : 'terkecil'; return { kind: 'sheet', sheets: [groupSheet(c, `${c.name(i.nilai)} ${w}`, i.kelompok, [{ title: `${c.name(i.nilai)} ${w}`, fmt: c.col(i.nilai).fmt, f: (k) => (c.modern ? `=${i.arah}IFS(${c.X(i.nilai)},${c.X(i.kelompok)},${k})` : `=IFERROR(AGGREGATE(${i.arah === 'MAX' ? 14 : 15},6,${c.X(i.nilai)}/((${c.X(i.kelompok)}=${k})*ISNUMBER(${c.X(i.nilai)})),1),"")`) }])] }; },
  explain: (i, c) => `Mengambil ${c.name(i.nilai)} paling ${i.arah === 'MAX' ? 'besar' : 'kecil'} di antara baris yang ${c.name(i.kelompok)}-nya sama.`,
});
