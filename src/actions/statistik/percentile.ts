import { numText } from '../ctx';
import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'percentile', category: 'statistik', label: 'Persentil dan kuartil', keywords: ['percentile', 'quartile', 'persentil', 'kuartil', 'p90'],
  sentence: 'Cari persentil ke {p} dan kuartil dari {kolom}', fields: { p: { kind: 'num', label: 'Persentil', value: 90, min: 0, max: 100 }, kolom: numCol('Kolom angka', undefined, { area: true }) }, output: 'cell', minExcel: '2010',
  build: (i, c) => { const R = c.R(i.kolom), fmt = '#,##0.00'; return { kind: 'cells', items: [{ label: `Persentil ${i.p}`, f: `=PERCENTILE.INC(${R},${numText(+(i.p / 100).toPrecision(12))})`, fmt, bold: true }, ...[1, 2, 3].map((q) => ({ label: `Kuartil ${q}`, f: `=QUARTILE.INC(${R},${q})`, fmt }))] }; },
  explain: (i, c) => `Persentil ${i.p} adalah angka yang tidak dilampaui oleh ${i.p}% isi ${c.name(i.kolom)}.`,
});
