import { dateCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'week-quarter', category: 'tanggal', label: 'Minggu ke berapa, kuartal ke berapa', keywords: ['isoweeknum', 'weeknum', 'kuartal', 'triwulan', 'quarter', 'minggu ke'], minExcel: '2013',
  sentence: 'Hitung {apa} ke berapa dari {tanggal}', output: 'column',
  fields: { apa: { kind: 'choice', label: 'Yang dihitung', options: [['minggu', 'minggu'], ['kuartal', 'kuartal']] }, tanggal: dateCol('Kolom tanggal') },
  build: (i, c) => ({ kind: 'column', columns: [{ title: i.apa === 'minggu' ? 'Minggu ke' : 'Kuartal', fmt: '0', f: (r) => { const x = c.at(r, i.tanggal); return ifBlank(x, i.apa === 'minggu' ? `ISOWEEKNUM(${x})` : `ROUNDUP(MONTH(${x})/3,0)`); } }] }),
  explain: (i, c) => (i.apa === 'minggu' ? `Nomor minggu ${c.name(i.tanggal)} dalam setahun, dengan Senin sebagai hari pertama (standar ISO).` : `Januari sampai Maret kuartal 1, April sampai Juni kuartal 2, dan seterusnya.`),
});
