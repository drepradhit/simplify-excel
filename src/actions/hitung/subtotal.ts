import { RE, numCol, totalOf } from '../shared';
import { action } from '../types';

export default action({
  id: 'subtotal', category: 'hitung', label: 'Total hanya dari baris yang tampil setelah difilter', keywords: ['subtotal', 'filter', 'baris tampil', 'visible'],
  sentence: 'Jumlahkan {kolom}, hanya dari baris yang tampil', fields: { kolom: numCol('Kolom yang dijumlahkan', RE.total) }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${totalOf(c.name(i.kolom))} yang tampil`, f: `=SUBTOTAL(109,${c.R(i.kolom)})`, fmt: c.col(i.kolom).fmt }] }),
  explain: (i, c) => `Menjumlahkan ${c.name(i.kolom)} tanpa baris yang tersembunyi. Angkanya berubah sendiri waktu kamu memfilter di Excel.`,
});
