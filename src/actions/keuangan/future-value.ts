import { action } from '../types';

export default action({
  id: 'future-value', category: 'keuangan', label: 'Nilai tabungan di masa depan', keywords: ['fv', 'tabungan', 'investasi', 'bunga majemuk', 'deposito'],
  sentence: 'Hitung tabungan dengan saldo awal {awal}, setoran {setor} per bulan, bunga {bunga} per tahun, selama {bulan} bulan', output: 'cell',
  fields: { awal: { kind: 'num', label: 'Saldo awal', value: 0, min: 0 }, setor: { kind: 'num', label: 'Setoran per bulan', min: 0 }, bunga: { kind: 'num', label: 'Bunga per tahun', min: 0, suffix: '%' }, bulan: { kind: 'num', label: 'Jumlah bulan', min: 1, int: true } },
  build: (i) => ({ kind: 'cells', items: [{ label: 'Saldo awal', v: i.awal, fmt: '#,##0' }, { label: 'Setoran per bulan', v: i.setor, fmt: '#,##0' }, { label: 'Bunga per tahun', v: i.bunga / 100, fmt: '0.00%' }, { label: 'Jumlah bulan', v: i.bulan, fmt: '0' }, { label: 'Saldo akhir', f: '=-FV({2}/12,{3},{1},{0})', fmt: '#,##0', bold: true }, { label: 'Total setoran', f: '={0}+{1}*{3}', fmt: '#,##0' }, { label: 'Hasil bunga', f: '={4}-{5}', fmt: '#,##0' }] }),
  explain: () => 'Bunga dihitung tiap bulan dan ikut berbunga. Setoran dianggap masuk di akhir bulan. Pajak dan biaya bank belum dihitung.',
});
