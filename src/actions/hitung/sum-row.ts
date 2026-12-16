import { action } from '../types';

export default action({
  id: 'sum-row', category: 'hitung', label: 'Jumlahkan beberapa kolom per baris', keywords: ['sum', 'jumlah ke samping', 'total per baris'],
  sentence: 'Di tiap baris, jumlahkan {kolom}', fields: { kolom: { kind: 'cols', type: 'number', label: 'Kolom yang dijumlahkan', min: 2 } }, output: 'column',
  build: (i, c) => {
    const k = [...i.kolom].sort((a: number, b: number) => a - b) as number[], run = k.every((x, j) => !j || x === k[j - 1]! + 1);
    return { kind: 'column', columns: [{ title: 'Jumlah', fmt: c.col(k[0]!).fmt, f: (r) => `=SUM(${run ? `${c.at(r, k[0]!)}:${c.at(r, k.at(-1)!)}` : k.map((x) => c.at(r, x)).join(',')})` }] };
  },
  explain: (i, c) => `Menjumlahkan ${i.kolom.map((k: number) => c.name(k)).join(', ')} di tiap baris.`,
});
