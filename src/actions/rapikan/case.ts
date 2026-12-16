import { RE, anyCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'case', category: 'rapikan', label: 'Ubah besar kecil huruf', keywords: ['upper', 'lower', 'proper', 'kapital', 'huruf besar', 'huruf kecil'],
  sentence: 'Ubah {kolom} jadi {gaya}', output: 'column', over: 'kolom',
  fields: { kolom: anyCol('Kolom teks', RE.name), gaya: { kind: 'choice', label: 'Gaya huruf', options: [['PROPER', 'Huruf Besar Tiap Kata'], ['UPPER', 'HURUF BESAR SEMUA'], ['LOWER', 'huruf kecil semua']] } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} (huruf)`, v: (r) => { const v = c.val(r, i.kolom); return typeof v !== 'string' ? v : i.gaya === 'UPPER' ? v.toUpperCase() : i.gaya === 'LOWER' ? v.toLowerCase() : v.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()); }, f: (r) => ifBlank(c.at(r, i.kolom), `${i.gaya}(${c.at(r, i.kolom)})`) }] }),
  explain: (i, c) => `Mengubah huruf di ${c.name(i.kolom)} tanpa mengubah kata-katanya.`,
});
