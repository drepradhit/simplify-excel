import { describe, matches } from '../ctx';
import { fullTable, mask, rowsSheet, spillSheet } from '../shared';
import { action } from '../types';
import type { Cond } from '../types';

export default action({
  id: 'filter', category: 'urut', label: 'Saring data ke sheet baru', keywords: ['filter', 'saring', 'pilih data', 'syarat'],
  sentence: 'Salin baris yang {syarat}', output: 'sheet', values: (_, c) => !c.modern, fields: { syarat: { kind: 'conds', label: 'Syarat' } },
  build: (i, c) => { const C = i.syarat as Cond[], rows = c.rows.filter((r) => C.every((k) => matches(c, k, c.val(r, k.c!)))), name = `${c.t.sheet} tersaring`; return { kind: 'sheet', sheets: [c.modern ? spillSheet(c, name, `=FILTER(${fullTable(c)},${mask(c, C)},"Tidak ada yang cocok")`, rows.length) : rowsSheet(c, name, rows)] }; },
  explain: (i, c) => `Menyalin baris dengan ${describe(c, i.syarat)} ke sheet baru.`,
});
