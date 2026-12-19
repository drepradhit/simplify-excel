import { span } from '../shared';
import { action } from '../types';

export default action({
  id: 'sum-row', category: 'hitung', label: 'Jumlahkan beberapa kolom per baris', keywords: ['sum', 'jumlah ke samping', 'total per baris'],
  sentence: 'Di tiap baris, jumlahkan {kolom}', fields: { kolom: { kind: 'cols', type: 'number', label: 'Kolom yang dijumlahkan', min: 2 } }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Jumlah', fmt: c.col(Math.min(...i.kolom)).fmt, f: (r) => `=SUM(${span(c, r, i.kolom)})` }] }),
  explain: (i, c) => `Menjumlahkan ${i.kolom.map((k: number) => c.name(k)).join(', ')} di tiap baris.`,
});
