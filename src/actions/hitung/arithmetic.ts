import { RE, numCol } from '../shared';
import { action } from '../types';

const WORD: Record<string, string> = { '+': 'ditambah', '-': 'dikurangi', '*': 'dikali', '/': 'dibagi' };
export default action({
  id: 'arithmetic', category: 'hitung', label: 'Tambah, kurang, kali, atau bagi dua kolom', keywords: ['kali', 'bagi', 'kurang', 'tambah', 'perkalian', 'pembagian', 'selisih', 'jumlah kali harga'],
  sentence: 'Hitung {a} {op} {b}', fields: { a: numCol('Kolom pertama', RE.qty), op: { kind: 'choice', label: 'Hitungan', value: '*', options: Object.entries(WORD) as [string, string][] }, b: numCol('Kolom kedua', RE.price) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.a)} ${i.op === '*' ? 'x' : i.op} ${c.name(i.b)}`, fmt: i.op === '/' ? '#,##0.00' : (c.col(i.b).fmt ?? c.col(i.a).fmt), f: (r) => (i.op === '/' ? `=IF(${c.at(r, i.b)}=0,"",${c.at(r, i.a)}/${c.at(r, i.b)})` : `=${c.at(r, i.a)}${i.op}${c.at(r, i.b)}`) }] }),
  explain: (i, c) => `Di tiap baris, ${c.name(i.a)} ${WORD[i.op]} ${c.name(i.b)}.${i.op === '/' ? ' Kalau pembaginya 0 atau kosong, hasilnya dikosongkan.' : ''}`,
});
