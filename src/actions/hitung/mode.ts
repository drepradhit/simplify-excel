import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'mode', category: 'hitung', label: 'Nilai yang paling sering muncul', keywords: ['mode', 'modus', 'terbanyak', 'sering'], minExcel: '2010',
  sentence: 'Cari angka yang paling sering muncul di {kolom}', fields: { kolom: numCol('Kolom angka', undefined, { area: true }) }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${c.name(i.kolom)} paling sering`, f: `=IFERROR(MODE.SNGL(${c.R(i.kolom)}),"Tidak ada yang berulang")`, fmt: c.col(i.kolom).fmt }] }),
  explain: (i, c) => `Mencari angka di ${c.where(i.kolom)} yang muncul paling banyak.`,
});
