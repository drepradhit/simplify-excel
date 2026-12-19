import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'stdev', category: 'statistik', label: 'Simpangan baku dan variansi', keywords: ['stdev', 'var', 'standar deviasi', 'varians', 'variance'],
  sentence: 'Hitung simpangan baku dan variansi {kolom}, datanya {jenis}', output: 'cell', minExcel: '2010',
  fields: { kolom: numCol('Kolom angka', undefined, { area: true }), jenis: { kind: 'choice', label: 'Jenis data', options: [['S', 'sebagian (sampel)'], ['P', 'semuanya (populasi)']] } },
  build: (i, c) => ({ kind: 'cells', items: [{ label: 'Simpangan baku', f: `=STDEV.${i.jenis}(${c.R(i.kolom)})`, fmt: '#,##0.00' }, { label: 'Variansi', f: `=VAR.${i.jenis}(${c.R(i.kolom)})`, fmt: '#,##0.00' }] }),
  explain: (i, c) => `Simpangan baku menunjukkan seberapa jauh ${c.name(i.kolom)} menyebar dari rata-ratanya. Variansi adalah kuadratnya.`,
});
