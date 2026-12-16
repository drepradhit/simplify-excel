import { str } from '../ctx';
import { anyCol } from '../shared';
import { isErr } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'fix-errors', category: 'label', label: 'Ganti error dengan teks atau kosong', keywords: ['iferror', '#n/a', '#div/0!', '#value!', '#ref!', 'error'],
  sentence: 'Di {kolom}, ganti error dengan {teks}', output: 'column',
  fields: { kolom: anyCol('Kolom'), teks: { kind: 'text', label: 'Pengganti error', value: '', space: true } },
  validate: (i, c) => (i.kolom !== null && !c.rows.some((r) => isErr(c.val(r, i.kolom))) ? [{ level: 'warn', field: 'kolom', text: `Tidak ada error di kolom ${c.name(i.kolom)} saat ini.` }] : []),
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} tanpa error`, fmt: c.col(i.kolom).fmt, f: (r) => { const x = c.at(r, i.kolom); return `=IFERROR(IF(${x}="","",${x}),${str(i.teks)})`; } }] }),
  explain: (i, c) => `Menyalin ${c.name(i.kolom)}. Kalau isinya error, diganti ${i.teks ? `"${i.teks}"` : 'sel kosong'}.`,
});
