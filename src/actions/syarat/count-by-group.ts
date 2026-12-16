import { RE, anyCol, groupIssues, groupSheet } from '../shared';
import { action } from '../types';

export default action({
  id: 'count-by-group', category: 'syarat', label: 'Jumlah data per kelompok', keywords: ['countif', 'countifs', 'berapa banyak', 'frekuensi', 'hitung per'],
  sentence: 'Hitung ada berapa baris untuk tiap {kelompok}', fields: { kelompok: anyCol('Kolom kelompok', RE.group) }, output: 'sheet',
  validate: (i, c) => groupIssues(c, i.kelompok, 'kelompok'),
  build: (i, c) => ({ kind: 'sheet', sheets: [groupSheet(c, `Jumlah per ${c.name(i.kelompok)}`, i.kelompok, [{ title: 'Jumlah data', fmt: '#,##0', total: true, f: (k) => `=COUNTIFS(${c.X(i.kelompok)},${k})` }])] }),
  explain: (i, c) => `Menghitung berapa kali tiap ${c.name(i.kelompok)} muncul.`,
});
