import { dateCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'time-decimal', category: 'tanggal', label: 'Ubah jam jadi angka desimal', keywords: ['jam desimal', '7:30 jadi 7,5', 'upah per jam', 'konversi jam'],
  sentence: 'Ubah {jam} jadi angka jam', fields: { jam: dateCol('Kolom jam', /jam|lama|durasi|waktu/i) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.jam)} (angka)`, fmt: '0.00', f: (r) => ifBlank(c.at(r, i.jam), `${c.at(r, i.jam)}*24`) }] }),
  explain: (i, c) => `Mengalikan ${c.name(i.jam)} dengan 24. Jam 7:30 jadi 7,5, jadi bisa dikali upah per jam.`,
});
