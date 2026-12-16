import { str } from '../ctx';
import { dateCol, ifBlank } from '../shared';
import { MONTH_NAMES } from '../../detect/values';
import { action } from '../types';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export default action({
  id: 'date-name', category: 'tanggal', label: 'Nama hari atau bulan dalam bahasa Indonesia', keywords: ['nama hari', 'nama bulan', 'senin', 'januari', 'weekday', 'choose'],
  sentence: 'Tulis nama {apa} dari {tanggal}', output: 'column',
  fields: { apa: { kind: 'choice', label: 'Yang ditulis', options: [['hari', 'hari'], ['bulan', 'bulan']] }, tanggal: dateCol('Kolom tanggal') },
  build: (i, c) => ({ kind: 'column', columns: [{ title: i.apa === 'hari' ? 'Hari' : 'Bulan', f: (r) => { const x = c.at(r, i.tanggal); return ifBlank(x, `CHOOSE(${i.apa === 'hari' ? 'WEEKDAY' : 'MONTH'}(${x}),${(i.apa === 'hari' ? DAYS : MONTH_NAMES).map(str).join(',')})`); } }] }),
  explain: (i, c) => `Menulis nama ${i.apa} dari ${c.name(i.tanggal)}. Tetap bahasa Indonesia walaupun Excel-nya berbahasa Inggris.`,
});
