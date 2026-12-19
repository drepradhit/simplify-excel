import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'median', category: 'hitung', label: 'Nilai tengah', keywords: ['median', 'tengah'],
  sentence: 'Cari nilai tengah dari {kolom}', fields: { kolom: numCol('Kolom angka', undefined, { area: true }) }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `Nilai tengah ${c.name(i.kolom)}`, f: `=MEDIAN(${c.R(i.kolom)})`, fmt: c.col(i.kolom).fmt }] }),
  explain: (i, c) => `Angka yang posisinya persis di tengah kalau ${c.where(i.kolom)} diurutkan.`,
});
