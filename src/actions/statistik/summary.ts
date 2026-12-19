import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'summary', category: 'statistik', label: 'Ringkasan data', keywords: ['descriptive', 'statistik deskriptif', 'count', 'quartile', 'stdev', 'rangkuman'],
  sentence: 'Buat ringkasan {kolom}', fields: { kolom: numCol('Kolom angka', undefined, { area: true }) }, output: 'cell', minExcel: '2010',
  build: (i, c) => { const R = c.R(i.kolom), fmt = c.col(i.kolom).fmt, d = '#,##0.00'; return { kind: 'cells', items: [{ label: 'Jumlah data', f: `=COUNT(${R})`, fmt: '#,##0' }, { label: 'Rata-rata', f: `=AVERAGE(${R})`, fmt: d }, { label: 'Nilai tengah', f: `=MEDIAN(${R})`, fmt: d }, { label: 'Simpangan baku', f: `=IFERROR(STDEV.S(${R}),"")`, fmt: d }, { label: 'Terkecil', f: `=MIN(${R})`, fmt }, { label: 'Kuartil 1', f: `=QUARTILE.INC(${R},1)`, fmt: d }, { label: 'Kuartil 3', f: `=QUARTILE.INC(${R},3)`, fmt: d }, { label: 'Terbesar', f: `=MAX(${R})`, fmt }] }; },
  explain: (i, c) => `Delapan angka untuk mengenali isi ${c.name(i.kolom)}: banyaknya, pusatnya, sebarannya, dan batas-batasnya.`,
});
