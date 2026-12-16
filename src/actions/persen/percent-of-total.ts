import { RE, numCol, once } from '../shared';
import { action } from '../types';

export default action({
  id: 'percent-of-total', category: 'persen', label: 'Persen dari total', keywords: ['persentase', 'kontribusi', 'porsi', 'percent'],
  sentence: 'Hitung berapa persen {kolom} dari totalnya', fields: { kolom: numCol('Kolom angka', RE.total) }, output: 'column',
  build: (i, c) => { const sum = once(c, `sum${i.kolom}`, () => c.rows.reduce((a, r) => a + c.num(r, i.kolom), 0)); return { kind: 'column', columns: [{ title: `% ${c.name(i.kolom)}`, fmt: '0.0%', heavy: true, v: (r) => (sum ? c.num(r, i.kolom) / sum : '#DIV/0!'), f: (r) => `=${c.at(r, i.kolom)}/SUM(${c.R(i.kolom)})` }] }; },
  explain: (i, c) => `Tiap ${c.name(i.kolom)} dibagi jumlah semuanya.`,
});
