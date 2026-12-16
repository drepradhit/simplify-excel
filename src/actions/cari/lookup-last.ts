import { literal } from '../ctx';
import { RE, anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'lookup-last', category: 'cari', label: 'Cari data terakhir dari suatu nama', keywords: ['terakhir', 'terbaru', 'last', 'transaksi terakhir'],
  sentence: 'Cari {nama} yang isinya {x}, lalu ambil {ambil} dari baris paling bawah', output: 'cell',
  fields: { nama: anyCol('Kolom nama', RE.name), x: { kind: 'text', label: 'Yang dicari' }, ambil: anyCol('Kolom yang diambil') },
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${c.name(i.ambil)} terakhir ${i.x}`, f: `=IFERROR(LOOKUP(2,1/(${c.R(i.nama)}=${literal(i.x, c.col(i.nama).type).f}),${c.R(i.ambil)}),"Tidak ditemukan")`, fmt: c.col(i.ambil).fmt }] }),
  explain: (i, c) => `Mengambil ${c.name(i.ambil)} dari baris terbawah yang ${c.name(i.nama)}-nya "${i.x}".`,
});
