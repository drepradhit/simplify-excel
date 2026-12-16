import { numCol, once, quartile } from '../shared';
import { action } from '../types';

export default action({
  id: 'outliers', category: 'statistik', label: 'Cari data yang menyimpang jauh', keywords: ['outlier', 'pencilan', 'iqr', 'anomali', 'tidak wajar'],
  sentence: 'Tandai {kolom} yang menyimpang jauh', fields: { kolom: numCol('Kolom angka') }, output: 'column', minExcel: '2010',
  build: (i, c) => {
    const q = once(c, `iqr${i.kolom}`, () => { const s = c.rows.map((r) => c.val(r, i.kolom)).filter((v): v is number => typeof v === 'number').sort((a, b) => a - b), a = quartile(s, 0.25), b = quartile(s, 0.75); return [a - 1.5 * (b - a), b + 1.5 * (b - a)] as const; }), R = c.R(i.kolom), Q = (n: number) => `QUARTILE.INC(${R},${n})`;
    return { kind: 'column', columns: [{ title: `Cek ${c.name(i.kolom)}`, heavy: true, v: (r) => { const v = c.val(r, i.kolom); return typeof v !== 'number' ? '' : v < q[0] ? 'Terlalu kecil' : v > q[1] ? 'Terlalu besar' : ''; }, f: (r) => { const x = c.at(r, i.kolom); return `=IF(ISNUMBER(${x}),IF(${x}<${Q(1)}-1.5*(${Q(3)}-${Q(1)}),"Terlalu kecil",IF(${x}>${Q(3)}+1.5*(${Q(3)}-${Q(1)}),"Terlalu besar","")),"")`; } }] };
  },
  explain: (i, c) => `Menandai ${c.name(i.kolom)} yang jauhnya lebih dari 1,5 kali jarak kuartil 1 ke kuartil 3. Menyimpang belum tentu salah, jadi cek lagi datanya.`,
  summary: (v) => { const n = v.filter((x) => x === 'Terlalu kecil' || x === 'Terlalu besar').length; return n ? `${n.toLocaleString('id-ID')} baris menyimpang.` : 'Tidak ada yang menyimpang.'; },
});
