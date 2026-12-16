import { anyCol, fullTable, rowsSheet, sortRows, spillSheet } from '../shared';
import { action } from '../types';

const DIR: [string, string][] = [['asc', 'kecil ke besar (A ke Z)'], ['desc', 'besar ke kecil (Z ke A)']];
export default action({
  id: 'sort', category: 'urut', label: 'Urutkan data', keywords: ['sort', 'sortby', 'urut', 'abjad', 'ascending', 'descending'],
  sentence: 'Urutkan tabel menurut {k1} dari {d1}, lalu menurut {k2} dari {d2}', output: 'sheet', values: (_, c) => !c.modern,
  fields: { k1: anyCol('Kolom pertama'), d1: { kind: 'choice', label: 'Arah pertama', options: DIR }, k2: anyCol('Kolom kedua', undefined, { optional: true }), d2: { kind: 'choice', label: 'Arah kedua', options: DIR, when: (i) => i.k2 !== null } },
  build: (i, c) => { const K = [{ c: i.k1 as number, desc: i.d1 === 'desc' }, ...(i.k2 === null || i.k2 === undefined ? [] : [{ c: i.k2 as number, desc: i.d2 === 'desc' }])], name = `${c.t.sheet} terurut`; return { kind: 'sheet', sheets: [c.modern ? spillSheet(c, name, `=SORTBY(${fullTable(c)},${K.map((k) => `${c.X(k.c)},${k.desc ? -1 : 1}`).join(',')})`, c.n) : rowsSheet(c, name, sortRows(c, K))] }; },
  explain: (i, c) => `Menyalin tabel ke sheet baru dalam urutan ${c.name(i.k1)}${i.k2 !== null && i.k2 !== undefined ? `, lalu ${c.name(i.k2)}` : ''}. Urutan di sheet asal tidak berubah.`,
});
