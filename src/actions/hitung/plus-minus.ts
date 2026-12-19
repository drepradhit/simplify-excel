import { span } from '../shared';
import { action } from '../types';

export default action({
  id: 'plus-minus', category: 'hitung', label: 'Tambah dan kurangi beberapa kolom per baris', keywords: ['gaji bersih', 'take home pay', 'stok akhir', 'sisa', 'saldo akhir', 'dikurangi potongan', 'sum'],
  sentence: 'Di tiap baris, jumlahkan {tambah} lalu kurangi dengan {kurang}',
  fields: { tambah: { kind: 'cols', type: 'number', label: 'Kolom yang ditambah' }, kurang: { kind: 'cols', type: 'number', label: 'Kolom yang dikurangkan' } }, output: 'column',
  validate: (i, c) => { const both = i.tambah.filter((x: number) => i.kurang.includes(x)); return both.length ? [{ level: 'error', field: 'kurang', text: `${c.name(both[0])} dipilih di dua tempat.` }] : []; },
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Hasil akhir', fmt: c.col(i.tambah[0]).fmt, f: (r) => `=SUM(${span(c, r, i.tambah)})-SUM(${span(c, r, i.kurang)})` }] }),
  explain: (i, c) => `Menjumlahkan ${i.tambah.map((k: number) => c.name(k)).join(', ')}, lalu menguranginya dengan ${i.kurang.map((k: number) => c.name(k)).join(', ')}. Sel kosong dianggap 0.`,
});
