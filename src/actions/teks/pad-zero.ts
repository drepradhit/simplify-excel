import { RE, anyCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'pad-zero', category: 'teks', label: 'Tambah angka nol di depan', keywords: ['nol di depan', 'leading zero', 'text', '00001', 'nis'],
  sentence: 'Tambah nol di depan {kolom} sampai {n} digit', output: 'column',
  fields: { kolom: anyCol('Kolom', RE.code), n: { kind: 'num', label: 'Jumlah digit', value: 5, min: 2, max: 15, int: true } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} ${i.n} digit`, fmt: '@', f: (r) => ifBlank(c.at(r, i.kolom), `TEXT(${c.at(r, i.kolom)},"${'0'.repeat(i.n)}")`) }] }),
  explain: (i, c) => `Menambah nol di depan ${c.name(i.kolom)} supaya panjangnya ${i.n} digit. Hasilnya teks supaya nolnya tidak hilang.`,
});
