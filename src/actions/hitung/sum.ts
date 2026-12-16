import { RE, numCol, totalOf } from '../shared';
import { action } from '../types';

export default action({
  id: 'sum', category: 'hitung', label: 'Jumlahkan satu kolom', keywords: ['sum', 'total', 'jumlah', 'tambah semua'],
  sentence: 'Jumlahkan semua isi {kolom}', fields: { kolom: numCol('Kolom yang dijumlahkan', RE.total) }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${totalOf(c.name(i.kolom))}`, f: `=SUM(${c.R(i.kolom)})`, fmt: c.col(i.kolom).fmt }] }),
  explain: (i, c) => `Menjumlahkan semua angka di kolom ${c.name(i.kolom)}.`,
});
