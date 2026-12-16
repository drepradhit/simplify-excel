import { RE, dateCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'date-diff', category: 'tanggal', label: 'Selisih hari, bulan, atau tahun', keywords: ['selisih tanggal', 'datedif', 'days', 'lama hari', 'durasi'],
  sentence: 'Hitung selisih {satuan} dari {awal} ke {akhir}', output: 'column',
  fields: { satuan: { kind: 'choice', label: 'Satuan', options: [['D', 'hari'], ['M', 'bulan'], ['Y', 'tahun']] }, awal: dateCol('Tanggal awal', RE.start), akhir: dateCol('Tanggal akhir', RE.end) },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `Selisih ${{ D: 'hari', M: 'bulan', Y: 'tahun' }[i.satuan as 'D']}`, fmt: '0', f: (r) => { const a = c.at(r, i.awal), b = c.at(r, i.akhir); return `=IF(OR(${a}="",${b}=""),"",${i.satuan === 'D' ? `${b}-${a}` : `IF(${b}>=${a},DATEDIF(${a},${b},"${i.satuan}"),-DATEDIF(${b},${a},"${i.satuan}"))`})`; } }] }),
  explain: (i, c) => `Jarak dari ${c.name(i.awal)} ke ${c.name(i.akhir)}. Minus kalau tanggal akhirnya lebih dulu.`,
});
