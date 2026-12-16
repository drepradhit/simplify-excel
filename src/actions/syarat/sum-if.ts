import { criteria, describe } from '../ctx';
import { RE, numCol, totalOf } from '../shared';
import { action } from '../types';

export default action({
  id: 'sum-if', category: 'syarat', label: 'Total kalau memenuhi satu atau beberapa syarat', keywords: ['sumif', 'sumifs', 'jumlah jika', 'total kalau'],
  sentence: 'Jumlahkan {nilai} kalau {syarat}', fields: { nilai: numCol('Kolom yang dijumlahkan', RE.total), syarat: { kind: 'conds', label: 'Syarat' } }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${totalOf(c.name(i.nilai))}`, f: `=SUMIFS(${c.R(i.nilai)},${criteria(c, i.syarat, (k) => c.R(k))})`, fmt: c.col(i.nilai).fmt }] }),
  explain: (i, c) => `Menjumlahkan ${c.name(i.nilai)} dari baris dengan ${describe(c, i.syarat)}.`,
});
