import { str } from '../ctx';
import { anyCol, ifBlank, text } from '../shared';
import { action } from '../types';

export default action({
  id: 'split', category: 'teks', label: 'Pisahkan teks berdasarkan tanda', keywords: ['text to columns', 'textsplit', 'pecah', 'koma', 'delimiter'],
  sentence: 'Pisahkan {kolom} di setiap tanda {tanda} jadi {n} kolom', output: 'column',
  fields: { kolom: anyCol('Kolom'), tanda: { kind: 'text', label: 'Tanda pemisah', value: ',' }, n: { kind: 'num', label: 'Jumlah kolom', value: 2, min: 2, max: 20, int: true } },
  validate: (i, c) => { if (i.kolom === null || !i.tanda) return []; const max = Math.max(0, ...c.rows.map((r) => text(c.val(r, i.kolom)).split(i.tanda).length)); return max === 1 ? [{ level: 'warn', field: 'tanda', text: `Tanda "${i.tanda}" tidak ada di kolom ${c.name(i.kolom)}.` }] : max > i.n ? [{ level: 'warn', field: 'n', text: `Ada isi yang punya ${max} bagian. Bagian ke-${i.n + 1} dan seterusnya tidak ikut.` }] : []; },
  build: (i, c) => ({ kind: 'column', columns: Array.from({ length: i.n }, (_, k) => ({ title: `${c.name(i.kolom)} ${k + 1}`, f: (r: number) => { const x = c.at(r, i.kolom); return c.modern ? ifBlank(x, `IFERROR(TRIM(INDEX(TEXTSPLIT(${x},${str(i.tanda)}),${k + 1})),"")`) : `=TRIM(MID(SUBSTITUTE(${x},${str(i.tanda)},REPT(" ",LEN(${x}))),${k}*LEN(${x})+1,LEN(${x})))`; } })) }),
  explain: (i, c) => `Memotong ${c.name(i.kolom)} di setiap "${i.tanda}". Tiap potongan masuk kolom sendiri.`,
});
