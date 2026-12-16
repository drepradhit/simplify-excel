import { str } from '../ctx';
import { RE, dateCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'overdue', category: 'label', label: 'Tandai yang lewat jatuh tempo', keywords: ['jatuh tempo', 'terlambat', 'telat', 'overdue', 'today'],
  sentence: 'Tulis {teks} kalau {tanggal} sudah lewat', output: 'column',
  fields: { teks: { kind: 'text', label: 'Tanda', value: 'Terlambat' }, tanggal: dateCol('Kolom jatuh tempo', RE.due) },
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Status jatuh tempo', f: (r) => { const x = c.at(r, i.tanggal); return `=IF(AND(ISNUMBER(${x}),${x}<TODAY()),${str(i.teks)},"")`; } }] }),
  explain: (i, c) => `Membandingkan ${c.name(i.tanggal)} dengan tanggal hari ini. Statusnya ikut berubah tiap file dibuka.`,
  summary: (v, i) => `${v.filter((x) => x === i.teks).length.toLocaleString('id-ID')} baris sudah lewat.`,
});
