import type { Cond, Input } from '../types';
import { matches } from '../ctx';
import { RE, anyCol, fullTable, mask, rowsSheet, spillSheet } from '../shared';
import { action } from '../types';

const conds = (i: Input): Cond[] => [{ c: i.kolom, op: '=', v: i.x }];
export default action({
  id: 'all-matches', category: 'cari', label: 'Ambil semua baris yang cocok', keywords: ['filter', 'semua data', 'cari semua'],
  sentence: 'Ambil semua baris yang {kolom}-nya {x}', output: 'sheet', values: (_, c) => !c.modern,
  fields: { kolom: anyCol('Kolom', RE.group), x: { kind: 'text', label: 'Yang dicari' } },
  build: (i, c) => { const rows = c.rows.filter((r) => matches(c, conds(i)[0]!, c.val(r, i.kolom))); return { kind: 'sheet', sheets: [c.modern ? spillSheet(c, i.x, `=FILTER(${fullTable(c)},${mask(c, conds(i))},"Tidak ada yang cocok")`, rows.length) : rowsSheet(c, i.x, rows)] }; },
  explain: (i, c) => `Menyalin setiap baris yang ${c.name(i.kolom)}-nya "${i.x}" ke sheet baru.`,
});
