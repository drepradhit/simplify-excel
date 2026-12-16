import { action } from '../types';

export default action({
  id: 'break-even', category: 'keuangan', label: 'Titik impas', keywords: ['bep', 'break even', 'balik modal', 'biaya tetap', 'biaya variabel'],
  sentence: 'Hitung titik impas dengan biaya tetap {tetap}, harga jual {harga}, dan biaya variabel {variabel} per unit', output: 'cell',
  fields: { tetap: { kind: 'num', label: 'Biaya tetap', min: 0 }, harga: { kind: 'num', label: 'Harga jual per unit', min: 0 }, variabel: { kind: 'num', label: 'Biaya variabel per unit', min: 0 } },
  validate: (i) => (i.harga <= i.variabel ? [{ level: 'error', field: 'harga', text: 'Harga jual harus lebih besar dari biaya variabel. Kalau tidak, tiap unit yang terjual malah rugi.' }] : []),
  build: (i) => ({ kind: 'cells', items: [{ label: 'Biaya tetap', v: i.tetap, fmt: '#,##0' }, { label: 'Harga jual per unit', v: i.harga, fmt: '#,##0' }, { label: 'Biaya variabel per unit', v: i.variabel, fmt: '#,##0' }, { label: 'Titik impas (unit)', f: '=ROUNDUP({0}/({1}-{2}),0)', fmt: '#,##0', bold: true }, { label: 'Titik impas (omzet)', f: '={3}*{1}', fmt: '#,##0' }] }),
  explain: () => 'Biaya tetap dibagi untung per unit, dibulatkan ke atas. Di jumlah itu omzet pas menutup semua biaya.',
});
