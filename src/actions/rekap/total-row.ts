import { isBlank } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'total-row', category: 'rekap', label: 'Tambah baris total di bawah tabel', keywords: ['total bawah', 'sum', 'baris jumlah', 'footer'],
  sentence: 'Tambah total untuk {kolom} di bawah tabel', fields: { kolom: { kind: 'cols', type: 'number', label: 'Kolom yang dijumlahkan' } }, output: 'cell',
  validate: (_, c) => { const at = c.t.r2 + 1; return c.t.totals ? [{ level: 'error', text: `Tabel ini sudah punya baris total di baris ${at + 1}.` }] : c.t.columns.some((k) => !isBlank(c.val(at, k.c)) || c.cell(at, k.c)?.f) ? [{ level: 'error', text: `Baris ${at + 1} sudah ada isinya, jadi totalnya tidak bisa ditaruh di sana.` }] : []; },
  build: (i, c) => {
    const at = c.t.r2 + 1, first = c.t.columns.find((k) => !i.kolom.includes(k.c));
    // Dihitung dari sel tepat di atasnya, bukan rentang terkunci, supaya bentuknya sama dengan yang dibuat Excel
    return { kind: 'below', at, row: c.t.columns.map((k) => { const s = c.cell(c.t.r2, k.c)?.s, base = { bold: true, ...(typeof s === 'string' ? { xf: +(/^x(\d+)/.exec(s)?.[1] ?? 0) } : {}) }; return i.kolom.includes(k.c) ? { ...base, f: `=SUM(${c.at(c.t.r1, k.c)}:${c.at(c.t.r2, k.c)})`, fmt: k.fmt } : k === first ? { bold: true, v: 'Total' } : { bold: true }; }) };
  },
  explain: (i, c) => `Menjumlahkan ${(i.kolom as number[]).map((k) => c.name(k)).join(', ')} di baris tepat di bawah tabel.`,
});
