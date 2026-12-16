import { criteria, describe } from '../ctx';
import { action } from '../types';

export default action({
  id: 'count-if', category: 'syarat', label: 'Hitung berapa yang memenuhi syarat', keywords: ['countif', 'countifs', 'berapa banyak', 'jumlah baris'],
  sentence: 'Hitung berapa baris yang {syarat}', fields: { syarat: { kind: 'conds', label: 'Syarat' } }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: 'Jumlah baris', f: `=COUNTIFS(${criteria(c, i.syarat, (k) => c.R(k))})`, fmt: '#,##0' }] }),
  explain: (i, c) => `Menghitung baris dengan ${describe(c, i.syarat)}.`,
});
