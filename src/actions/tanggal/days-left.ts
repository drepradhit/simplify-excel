import { RE, dateCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'days-left', category: 'tanggal', label: 'Sisa hari ke tanggal tertentu', keywords: ['sisa hari', 'countdown', 'hitung mundur', 'deadline', 'today'],
  sentence: 'Hitung sisa hari sampai {tanggal}', fields: { tanggal: dateCol('Kolom tanggal', RE.due) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Sisa hari', fmt: '0', f: (r) => ifBlank(c.at(r, i.tanggal), `${c.at(r, i.tanggal)}-TODAY()`) }] }),
  explain: (i, c) => `${c.name(i.tanggal)} dikurangi tanggal hari ini. Minus berarti sudah lewat.`,
});
