import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'trend', category: 'statistik', label: 'Garis tren dan perkiraan', keywords: ['regresi', 'forecast', 'slope', 'intercept', 'prediksi', 'tren'],
  sentence: 'Perkirakan {y} dari {x}, untuk {x} sebesar {n}', fields: { y: numCol('Kolom yang diperkirakan'), x: numCol('Kolom penentu'), n: { kind: 'num', label: 'Nilai penentu' } }, output: 'cell', minExcel: '2016',
  build: (i, c) => { const Y = c.R(i.y), X = c.R(i.x); return { kind: 'cells', items: [{ label: 'Kemiringan', f: `=SLOPE(${Y},${X})`, fmt: '#,##0.00' }, { label: 'Titik potong', f: `=INTERCEPT(${Y},${X})`, fmt: '#,##0.00' }, { label: 'Kecocokan garis (R²)', f: `=RSQ(${Y},${X})`, fmt: '0.0%' }, { label: `${c.name(i.x)}`, v: i.n, fmt: 'General' }, { label: `Perkiraan ${c.name(i.y)}`, f: `=FORECAST.LINEAR({3},${Y},${X})`, fmt: '#,##0.00', bold: true }] }; },
  explain: (i, c) => `Menarik garis lurus dari pasangan ${c.name(i.x)} dan ${c.name(i.y)}. R² mendekati 100% berarti datanya dekat dengan garis.`,
});
