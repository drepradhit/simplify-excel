import { numText } from '../ctx';
import { ifBlank, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'mod', category: 'hitung', label: 'Sisa bagi', keywords: ['mod', 'modulus', 'sisa', 'ganjil genap'],
  sentence: 'Cari sisa dari {kolom} dibagi {n}', fields: { kolom: numCol('Kolom angka'), n: { kind: 'num', label: 'Pembagi', value: 2 } }, output: 'column',
  validate: (i) => (i.n === 0 ? [{ level: 'error', field: 'n', text: 'Pembagi tidak boleh 0.' }] : []),
  build: (i, c) => ({ kind: 'column', columns: [{ title: `Sisa ${c.name(i.kolom)} : ${i.n}`, f: (r) => ifBlank(c.at(r, i.kolom), `MOD(${c.at(r, i.kolom)},${numText(i.n)})`) }] }),
  explain: (i, c) => `Sisa pembagian ${c.name(i.kolom)} dengan ${i.n}. Contohnya 7 dibagi 2 bersisa 1.`,
});
