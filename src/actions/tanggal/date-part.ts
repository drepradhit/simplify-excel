import { dateCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'date-part', category: 'tanggal', label: 'Ambil hari, bulan, atau tahun', keywords: ['day', 'month', 'year', 'tahun', 'bulan'],
  sentence: 'Ambil {bagian} dari {tanggal}', output: 'column',
  fields: { bagian: { kind: 'choice', label: 'Bagian', options: [['YEAR', 'tahun'], ['MONTH', 'bulan'], ['DAY', 'hari']] }, tanggal: dateCol('Kolom tanggal') },
  build: (i, c) => ({ kind: 'column', columns: [{ title: { YEAR: 'Tahun', MONTH: 'Bulan', DAY: 'Hari' }[i.bagian as 'YEAR'], fmt: '0', f: (r) => ifBlank(c.at(r, i.tanggal), `${i.bagian}(${c.at(r, i.tanggal)})`) }] }),
  explain: (i, c) => `Mengambil angka ${i.bagian === 'YEAR' ? 'tahun' : i.bagian === 'MONTH' ? 'bulan' : 'hari'} dari ${c.name(i.tanggal)}.`,
});
