import { RE, numCol, totalOf } from '../shared';
import { action } from '../types';

export default action({
  id: 'sumproduct', category: 'hitung', label: 'Total dari jumlah kali harga', keywords: ['sumproduct', 'omzet', 'total penjualan', 'jumlah x harga'],
  sentence: 'Kalikan {jumlah} dengan {harga} di tiap baris, lalu jumlahkan semuanya', fields: { jumlah: numCol('Kolom jumlah', RE.qty), harga: numCol('Kolom harga', RE.price) }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${totalOf(c.name(i.jumlah))} x ${c.name(i.harga)}`, f: `=SUMPRODUCT(${c.R(i.jumlah)},${c.R(i.harga)})`, fmt: c.col(i.harga).fmt }] }),
  explain: (i, c) => `Mengalikan ${c.name(i.jumlah)} dan ${c.name(i.harga)} baris demi baris, lalu menjumlahkan hasilnya tanpa kolom bantu.`,
});
