import { literal } from '../ctx';
import { RE, dateCol, numCol, totalOf } from '../shared';
import { action } from '../types';

const D = (s: string) => literal(s, 'date').f;
export default action({
  id: 'sum-between-dates', category: 'syarat', label: 'Total antara dua tanggal', keywords: ['sumifs tanggal', 'periode', 'rentang tanggal', 'dari sampai'],
  sentence: 'Jumlahkan {nilai} dengan {tanggal} dari {awal} sampai {akhir}', output: 'cell',
  fields: { nilai: numCol('Kolom yang dijumlahkan', RE.total), tanggal: dateCol('Kolom tanggal'), awal: { kind: 'date', label: 'Tanggal awal' }, akhir: { kind: 'date', label: 'Tanggal akhir' } },
  validate: (i) => (i.awal > i.akhir ? [{ level: 'error', field: 'akhir', text: 'Tanggal akhir lebih dulu dari tanggal awal.' }] : []),
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${totalOf(c.name(i.nilai))}`, f: `=SUMIFS(${c.R(i.nilai)},${c.R(i.tanggal)},">="&${D(i.awal)},${c.R(i.tanggal)},"<"&${D(i.akhir)}+1)`, fmt: c.col(i.nilai).fmt }] }),
  explain: (i, c) => `Menjumlahkan ${c.name(i.nilai)} dari ${i.awal} sampai ${i.akhir}, termasuk kedua tanggal itu.`,
});
