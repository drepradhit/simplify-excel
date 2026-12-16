import type { OutCell } from '../types';
import { str } from '../ctx';
import { anyCol, countKey, otherCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'compare-lists', category: 'cari', label: 'Bandingkan dua daftar, tampilkan yang beda', keywords: ['selisih data', 'rekonsiliasi', 'beda', 'compare', 'cocokkan daftar'],
  sentence: 'Bandingkan {kolom} dengan {lain} di {tabel}', output: 'sheet',
  fields: { kolom: anyCol('Kolom di tabel ini'), tabel: { kind: 'table', label: 'Tabel pembanding' }, lain: otherCol('Kolom pembanding', 'kolom') },
  build: (i, c) => {
    const o = c.other!, a = c.unique(i.kolom), b = c.unique(i.lain, o), A = new Set(a.map((x) => countKey(x.v))), B = new Set(b.map((x) => countKey(x.v)));
    const diff = [...a.filter((x) => !B.has(countKey(x.v))).map((x) => c.copy(x.r, i.kolom)), ...b.filter((x) => !A.has(countKey(x.v))).map((x) => c.copy(x.r, i.lain, o.sheet))];
    const from = o.sheet === c.t.sheet ? [c.name(i.kolom), c.name(i.lain, o)] : [c.t.sheet, o.sheet];
    const rows: OutCell[][] = [[{ v: 'Data', bold: true }, { v: `Jumlah di ${from[0]}`, bold: true }, { v: `Jumlah di ${from[1]}`, bold: true }, { v: 'Keterangan', bold: true }]];
    diff.forEach((d, j) => { const n = j + 2; rows.push([d, { f: `=COUNTIF(${c.X(i.kolom)},$A${n})`, fmt: '0' }, { f: `=COUNTIF(${c.X(i.lain, o)},$A${n})`, fmt: '0' }, { f: `=IF(AND(B${n}>0,C${n}>0),"Ada di keduanya",IF(B${n}>0,${str(`Hanya di ${from[0]}`)},${str(`Hanya di ${from[1]}`)}))` }]); });
    if (!diff.length) rows.push([{ v: 'Tidak ada yang beda' }]);
    return { kind: 'sheet', sheets: [{ name: 'Yang beda', rows }] };
  },
  explain: (i, c) => `Menampilkan data yang cuma ada di salah satu dari ${c.name(i.kolom)} dan ${c.name(i.lain, c.other!)}. Daftarnya dibuat dari isi saat ini.`,
});
