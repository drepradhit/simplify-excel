import { numText } from '../ctx';
import { dateCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'date-add', category: 'tanggal', label: 'Tambah hari, bulan, atau hari kerja', keywords: ['edate', 'workday', 'jatuh tempo', 'tambah tanggal', 'tempo 30 hari'],
  sentence: 'Tambah {n} {satuan} ke {tanggal}', output: 'column',
  fields: { n: { kind: 'num', label: 'Jumlah', value: 30, int: true }, satuan: { kind: 'choice', label: 'Satuan', options: [['D', 'hari'], ['M', 'bulan'], ['W', 'hari kerja']] }, tanggal: dateCol('Kolom tanggal') },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.tanggal)} + ${i.n} ${{ D: 'hari', M: 'bulan', W: 'hari kerja' }[i.satuan as 'D']}`, fmt: c.col(i.tanggal).fmt ?? 'dd/mm/yyyy', f: (r) => { const x = c.at(r, i.tanggal); return ifBlank(x, i.satuan === 'D' ? `${x}+${numText(i.n)}`.replace('+-', '-') : i.satuan === 'M' ? `EDATE(${x},${i.n})` : `WORKDAY(${x},${i.n})`); } }] }),
  explain: (i, c) => `Memajukan ${c.name(i.tanggal)} sebanyak ${i.n} ${i.satuan === 'D' ? 'hari' : i.satuan === 'M' ? 'bulan' : 'hari kerja, tanpa Sabtu dan Minggu'}.`,
});
