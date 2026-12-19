import { span } from '../shared';
import { action } from '../types';

export default action({
  id: 'average-row', category: 'hitung', label: 'Rata-rata beberapa kolom per baris', keywords: ['average', 'rata rata ke samping', 'rata rata per siswa', 'rata rata tiap baris'],
  sentence: 'Di tiap baris, hitung rata-rata {kolom}', fields: { kolom: { kind: 'cols', type: 'number', label: 'Kolom yang dirata-rata', min: 2 } }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Rata-rata', fmt: c.col(i.kolom[0]).fmt ?? '0.00', f: (r) => { const x = span(c, r, i.kolom); return `=IF(COUNT(${x})=0,"",AVERAGE(${x}))`; } }] }),
  explain: (i, c) => `Menghitung rata-rata ${i.kolom.map((k: number) => c.name(k)).join(', ')} di tiap baris. Sel kosong tidak ikut dibagi.`,
});
