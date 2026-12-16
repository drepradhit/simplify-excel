import { dateCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'month-end', category: 'tanggal', label: 'Tanggal akhir bulan', keywords: ['eomonth', 'akhir bulan', 'tanggal terakhir'],
  sentence: 'Cari tanggal akhir bulan dari {tanggal}', fields: { tanggal: dateCol('Kolom tanggal') }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Akhir bulan', fmt: c.col(i.tanggal).fmt ?? 'dd/mm/yyyy', f: (r) => ifBlank(c.at(r, i.tanggal), `EOMONTH(${c.at(r, i.tanggal)},0)`) }] }),
  explain: (i, c) => `Tanggal terakhir di bulan yang sama dengan ${c.name(i.tanggal)}.`,
});
