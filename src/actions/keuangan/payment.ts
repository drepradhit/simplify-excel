import { action } from '../types';

export default action({
  id: 'payment', category: 'keuangan', label: 'Cicilan per bulan', keywords: ['pmt', 'kpr', 'kredit', 'angsuran', 'pinjaman', 'cicilan'],
  sentence: 'Hitung cicilan pinjaman {pokok} dengan bunga {bunga} per tahun selama {bulan} bulan', output: 'cell',
  fields: { pokok: { kind: 'num', label: 'Pinjaman', min: 0 }, bunga: { kind: 'num', label: 'Bunga per tahun', min: 0, suffix: '%' }, bulan: { kind: 'num', label: 'Jumlah bulan', min: 1, max: 1200, int: true } },
  build: (i) => ({ kind: 'cells', items: [{ label: 'Pinjaman', v: i.pokok, fmt: '#,##0' }, { label: 'Bunga per tahun', v: i.bunga / 100, fmt: '0.00%' }, { label: 'Jumlah bulan', v: i.bulan, fmt: '0' }, { label: 'Cicilan per bulan', f: '=-PMT({1}/12,{2},{0})', fmt: '#,##0', bold: true }, { label: 'Total dibayar', f: '={3}*{2}', fmt: '#,##0' }, { label: 'Total bunga', f: '={4}-{0}', fmt: '#,##0' }] }),
  explain: () => 'Cicilan tetap tiap bulan dengan bunga efektif (anuitas), dibayar di akhir bulan. Ubah angka di selnya untuk mencoba nilai lain.',
});
