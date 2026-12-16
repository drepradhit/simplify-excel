import { numCol, once } from '../shared';
import { action } from '../types';

export default action({
  id: 'rank', category: 'urut', label: 'Kasih peringkat', keywords: ['rank', 'ranking', 'juara', 'peringkat', 'rank.eq'], minExcel: '2010',
  sentence: 'Beri peringkat {kolom}, nomor 1 untuk yang {arah}', output: 'column',
  fields: { kolom: numCol('Kolom angka', /nilai|total|skor|akhir/i), arah: { kind: 'choice', label: 'Nomor 1 untuk', options: [['0', 'terbesar'], ['1', 'terkecil']] } },
  build: (i, c) => { const pos = once(c, `rank${i.kolom}${i.arah}`, () => { const s = c.rows.map((r) => c.val(r, i.kolom)).filter((v): v is number => typeof v === 'number').sort((a, b) => (i.arah === '0' ? b - a : a - b)), m = new Map<number, number>(); s.forEach((v, j) => { if (!m.has(v)) m.set(v, j + 1); }); return m; }); return { kind: 'column', columns: [{ title: 'Peringkat', fmt: '0', heavy: true, v: (r) => { const v = c.val(r, i.kolom); return typeof v === 'number' ? pos.get(v)! : ''; }, f: (r) => { const x = c.at(r, i.kolom); return `=IF(ISNUMBER(${x}),RANK.EQ(${x},${c.R(i.kolom)},${i.arah}),"")`; } }] }; },
  explain: (i, c) => `Nomor 1 untuk ${c.name(i.kolom)} ${i.arah === '0' ? 'terbesar' : 'terkecil'}. Nilai yang sama dapat peringkat yang sama, dan nomor sesudahnya dilompati.`,
});
