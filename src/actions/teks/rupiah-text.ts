import { RE, ifBlank, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'rupiah-text', category: 'teks', label: 'Angka jadi teks Rupiah', keywords: ['rupiah', 'rp', 'format uang', 'text', 'dollar'],
  sentence: 'Tulis {kolom} sebagai teks Rupiah', fields: { kolom: numCol('Kolom angka', RE.total) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} (teks)`, width: 120, f: (r) => ifBlank(c.at(r, i.kolom), `"Rp"&SUBSTITUTE(FIXED(${c.at(r, i.kolom)},0),",",".")`) }] }),
  explain: (i, c) => `Menulis ${c.name(i.kolom)} seperti Rp1.250.000. Hasilnya teks, jadi tidak bisa dijumlahkan lagi.`,
});
