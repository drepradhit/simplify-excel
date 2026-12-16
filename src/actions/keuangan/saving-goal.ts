import { action } from '../types';

export default action({
  id: 'saving-goal', category: 'keuangan', label: 'Nabung berapa per bulan biar tercapai', keywords: ['target tabungan', 'pmt', 'menabung', 'dana pendidikan', 'dana pensiun'],
  sentence: 'Hitung setoran per bulan untuk mencapai {target} dalam {bulan} bulan, dengan saldo awal {awal} dan bunga {bunga} per tahun', output: 'cell',
  fields: { target: { kind: 'num', label: 'Target', min: 0 }, bulan: { kind: 'num', label: 'Jumlah bulan', min: 1, int: true }, awal: { kind: 'num', label: 'Saldo awal', value: 0, min: 0 }, bunga: { kind: 'num', label: 'Bunga per tahun', min: 0, suffix: '%' } },
  build: (i) => ({ kind: 'cells', items: [{ label: 'Target', v: i.target, fmt: '#,##0' }, { label: 'Jumlah bulan', v: i.bulan, fmt: '0' }, { label: 'Saldo awal', v: i.awal, fmt: '#,##0' }, { label: 'Bunga per tahun', v: i.bunga / 100, fmt: '0.00%' }, { label: 'Setoran per bulan', f: '=MAX(0,-PMT({3}/12,{1},-{2},{0}))', fmt: '#,##0', bold: true }] }),
  explain: () => 'Setoran tetap di akhir tiap bulan supaya saldonya pas dengan target. Nol berarti saldo awalnya sudah cukup.',
});
