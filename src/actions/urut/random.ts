import { blankRow, rowsSheet } from '../shared';
import { action } from '../types';

/** Pengacak dengan benih, supaya hasil yang diterapkan sama dengan preview. */
const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export default action({
  id: 'random', category: 'urut', label: 'Ambil data acak', keywords: ['rand', 'acak', 'sampel', 'undian', 'random sampling'],
  sentence: 'Ambil {n} baris secara acak, kocokan ke {kocok}', output: 'sheet', values: true,
  fields: { n: { kind: 'num', label: 'Jumlah baris', value: 10, min: 1, int: true }, kocok: { kind: 'num', label: 'Nomor kocokan', value: 1, min: 1, int: true } },
  build: (i, c) => { const next = rng(i.kocok * 7919 + c.n), a = c.rows.filter((r) => !blankRow(c, r)); for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(next() * (j + 1)); [a[j], a[k]] = [a[k]!, a[j]!]; } return { kind: 'sheet', sheets: [rowsSheet(c, 'Data acak', a.slice(0, i.n))] }; },
  explain: (i) => `Mengocok semua baris, lalu mengambil ${i.n} yang pertama. Ganti nomor kocokan untuk hasil lain. Hasilnya tidak berubah saat file dibuka.`,
});
