import { UserError } from '../ctx';
import { numCol } from '../shared';
import { action } from '../types';
import type { OutCell } from '../types';

const nice = (x: number) => { const p = 10 ** Math.floor(Math.log10(x)), k = x / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * p; };
export default action({
  id: 'histogram', category: 'statistik', label: 'Sebaran data per rentang', keywords: ['histogram', 'frequency', 'distribusi', 'kelompok nilai', 'interval'],
  sentence: 'Hitung sebaran {kolom} dalam rentang selebar {lebar}', output: 'sheet',
  fields: { kolom: numCol('Kolom angka'), lebar: { kind: 'num', label: 'Lebar rentang (kosongkan untuk otomatis)', optional: true, min: 0 } },
  validate: (i, c) => { if (i.kolom === null || !i.lebar) return []; const v = c.rows.map((r) => c.val(r, i.kolom)).filter((x): x is number => typeof x === 'number'), n = (v.reduce((a, b) => Math.max(a, b), -Infinity) - v.reduce((a, b) => Math.min(a, b), Infinity)) / i.lebar; return n > 1000 ? [{ level: 'error', field: 'lebar', text: 'Rentangnya terlalu sempit, hasilnya lebih dari 1.000 baris.' }] : []; },
  build: (i, c) => {
    const v = c.rows.map((r) => c.val(r, i.kolom)).filter((x): x is number => typeof x === 'number'); if (!v.length) throw new UserError(`Belum ada angka di kolom ${c.name(i.kolom)}.`);
    const lo = v.reduce((a, b) => Math.min(a, b)), hi = v.reduce((a, b) => Math.max(a, b)), w = i.lebar || nice((hi - lo) / 8 || 1), start = Math.floor(lo / w) * w, n = Math.floor((hi - start) / w) + 1, fmt = c.col(i.kolom).fmt, X = c.X(i.kolom), round = (x: number) => +x.toPrecision(12);
    return { kind: 'sheet', sheets: [{ name: `Sebaran ${c.name(i.kolom)}`, rows: [['Dari', 'Sampai kurang dari', 'Jumlah data', 'Persen'].map((t) => ({ v: t, bold: true })), ...Array.from({ length: n }, (_, k): OutCell[] => [{ v: round(start + k * w), fmt }, { v: round(start + (k + 1) * w), fmt }, { f: `=COUNTIFS(${X},">="&A${k + 2},${X},"<"&B${k + 2})`, fmt: '#,##0' }, { f: `=C${k + 2}/C$${n + 2}`, fmt: '0.0%' }]), [{ v: 'Total', bold: true }, {}, { f: `=SUM(C2:C${n + 1})`, fmt: '#,##0', bold: true }, {}]] }] };
  },
  explain: (i, c) => `Membagi ${c.name(i.kolom)} ke beberapa rentang, lalu menghitung isi tiap rentang. Ubah angka batasnya di sheet hasil kalau perlu.`,
});
