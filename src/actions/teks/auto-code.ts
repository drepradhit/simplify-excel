import { str } from '../ctx';
import { action } from '../types';

export default action({
  id: 'auto-code', category: 'teks', label: 'Bikin kode otomatis', keywords: ['nomor invoice', 'inv-001', 'kode barang', 'generate kode', 'row'],
  sentence: 'Buat kode dengan awalan {awalan}, angka {digit} digit, mulai dari {mulai}', output: 'column',
  fields: { awalan: { kind: 'text', label: 'Awalan', value: 'INV-', space: true }, digit: { kind: 'num', label: 'Jumlah digit', value: 4, min: 1, max: 12, int: true }, mulai: { kind: 'num', label: 'Mulai dari', value: 1, min: 0, int: true } },
  build: (i, c) => { const k = i.mulai - c.t.r1 - 1; return { kind: 'column', columns: [{ title: 'Kode', f: () => `=${str(i.awalan)}&TEXT(ROW()${k < 0 ? k : `+${k}`},"${'0'.repeat(i.digit)}")` }] }; },
  validate: () => [{ level: 'warn', text: 'Kodenya mengikuti nomor baris, jadi berubah kalau tabel diurutkan ulang.' }],
  explain: (i) => `Menyambung "${i.awalan}" dengan nomor urut ${i.digit} digit.`,
});
