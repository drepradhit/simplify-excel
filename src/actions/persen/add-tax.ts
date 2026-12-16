import { pct } from '../ctx';
import { RE, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'add-tax', category: 'persen', label: 'Tambah pajak (tarif diisi user)', keywords: ['ppn', 'pajak', 'tax', 'vat'],
  sentence: 'Tambahkan pajak {tarif} ke {harga}', fields: { tarif: { kind: 'num', label: 'Tarif pajak', min: 0, max: 100, suffix: '%' }, harga: numCol('Kolom harga', RE.price) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: `Pajak ${i.tarif}%`, fmt: c.col(i.harga).fmt, f: (r) => `=${c.at(r, i.harga)}*${pct(i.tarif)}` }, { title: `${c.name(i.harga)} + pajak`, fmt: c.col(i.harga).fmt, f: (r) => `=${c.at(r, i.harga)}*(1+${pct(i.tarif)})` }] }),
  explain: (i, c) => `Kolom pertama berisi pajaknya, kolom kedua ${c.name(i.harga)} ditambah pajak ${i.tarif}%.`,
});
