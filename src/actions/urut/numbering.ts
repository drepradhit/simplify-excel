import { action } from '../types';

export default action({
  id: 'numbering', category: 'urut', label: 'Nomor urut otomatis', keywords: ['row', 'nomor', 'no urut', 'sequence', '1 2 3'],
  sentence: 'Beri nomor urut mulai dari {mulai}', fields: { mulai: { kind: 'num', label: 'Mulai dari', value: 1, int: true } }, output: 'column',
  build: (i, c) => { const k = i.mulai - c.t.r1 - 1; return { kind: 'column', columns: [{ title: 'No', fmt: '0', width: 64, f: () => `=ROW()${k < 0 ? k : k ? `+${k}` : ''}` }] }; },
  explain: () => 'Nomornya diambil dari nomor baris, jadi tetap urut walaupun ada baris yang dihapus.',
});
