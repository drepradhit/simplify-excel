import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'average', category: 'hitung', label: 'Rata-rata', keywords: ['average', 'mean', 'rerata', 'rata rata'],
  sentence: 'Hitung rata-rata {kolom}', fields: { kolom: numCol('Kolom angka', undefined, { area: true }) }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `Rata-rata ${c.name(i.kolom)}`, f: `=AVERAGE(${c.R(i.kolom)})`, fmt: c.col(i.kolom).fmt ?? '#,##0.00' }] }),
  explain: (i, c) => `Menjumlahkan ${c.where(i.kolom)}, lalu membaginya dengan banyaknya sel yang berisi angka.`,
});
