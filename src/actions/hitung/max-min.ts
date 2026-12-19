import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'max-min', category: 'hitung', label: 'Nilai terbesar dan terkecil', keywords: ['max', 'min', 'maksimum', 'minimum', 'tertinggi', 'terendah'],
  sentence: 'Cari nilai terbesar dan terkecil di {kolom}', fields: { kolom: numCol('Kolom angka', undefined, { area: true }) }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${c.name(i.kolom)} terbesar`, f: `=MAX(${c.R(i.kolom)})`, fmt: c.col(i.kolom).fmt }, { label: `${c.name(i.kolom)} terkecil`, f: `=MIN(${c.R(i.kolom)})`, fmt: c.col(i.kolom).fmt }] }),
  explain: (i, c) => `Mengambil angka paling besar dan paling kecil di ${c.where(i.kolom)}.`,
});
