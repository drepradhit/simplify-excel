import { RE, anyCol, groupIssues, indexOf, rowsSheet, text } from '../shared';
import { keyOf } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'split-sheets', category: 'rekap', label: 'Pisahkan data jadi sheet per kelompok', keywords: ['pecah sheet', 'split', 'per cabang', 'pisah data'],
  sentence: 'Buat satu sheet untuk tiap {kelompok}', output: 'sheet', values: true, fields: { kelompok: anyCol('Kolom kelompok', RE.group) },
  validate: (i, c) => { if (i.kelompok === null) return []; const n = c.unique(i.kelompok).length; return n > 100 ? [{ level: 'error', field: 'kelompok', text: `${c.name(i.kelompok)} punya ${n.toLocaleString('id-ID')} macam isi. Batasnya 100 sheet, jadi pilih kolom lain.` }] : groupIssues(c, i.kelompok, 'kelompok'); },
  build: (i, c) => { const at = indexOf(c, i.kelompok); return { kind: 'sheet', sheets: c.unique(i.kelompok).map((g) => rowsSheet(c, text(g.v), at.get(keyOf(g.v))!)) }; },
  explain: (i, c) => `Menyalin baris ke sheet yang namanya diambil dari ${c.name(i.kelompok)}.`,
});
