import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'compare-groups', category: 'statistik', label: 'Uji beda dua kelompok', keywords: ['t-test', 'uji t', 't.test', 'f.test', 'uji f', 'signifikan'],
  sentence: 'Uji apakah {a} dan {b} berbeda, datanya {jenis}', output: 'cell', minExcel: '2010',
  fields: { a: numCol('Kelompok pertama'), b: numCol('Kelompok kedua'), jenis: { kind: 'choice', label: 'Jenis data', options: [['3', 'dari orang yang berbeda'], ['1', 'berpasangan, orangnya sama']] } },
  build: (i, c) => { const A = c.R(i.a), B = c.R(i.b); return { kind: 'cells', items: [{ label: `Rata-rata ${c.name(i.a)}`, f: `=AVERAGE(${A})`, fmt: '#,##0.00' }, { label: `Rata-rata ${c.name(i.b)}`, f: `=AVERAGE(${B})`, fmt: '#,##0.00' }, { label: 'Nilai p uji t', f: `=T.TEST(${A},${B},2,${i.jenis})`, fmt: '0.0000', bold: true }, { label: 'Nilai p uji F (sebaran)', f: `=F.TEST(${A},${B})`, fmt: '0.0000' }, { label: 'Kesimpulan (batas 5%)', f: '=IFERROR(IF({2}<0.05,"Rata-ratanya berbeda nyata","Belum terbukti berbeda"),"Tidak bisa dihitung")' }] }; },
  explain: () => 'Nilai p di bawah 0,05 biasanya dibaca sebagai berbeda nyata. Uji t di sini dua arah dan menganggap datanya menyebar normal.',
});
