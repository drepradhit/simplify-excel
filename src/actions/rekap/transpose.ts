import { a1, quoteSheet, rangeA1 } from '../../xlsx/ref';
import { action } from '../types';
import type { OutCell } from '../types';

export default action({
  id: 'transpose', category: 'rekap', label: 'Tukar baris dan kolom', keywords: ['transpose', 'putar tabel', 'balik baris kolom'],
  sentence: 'Tukar baris dan kolom tabel ini di sheet baru', output: 'sheet', fields: {},
  validate: (_, c) => (c.n > 2000 ? [{ level: 'error', text: `Tabelnya ${c.n.toLocaleString('id-ID')} baris. Batas untuk ditukar 2.000 baris karena semuanya jadi kolom.` }] : []),
  build: (_, c) => {
    const t = c.t, W = t.r2 - t.header + 1, H = t.c2 - t.c1 + 1, T = `${quoteSheet(t.sheet)}!${rangeA1({ r1: t.header, c1: t.c1, r2: t.r2, c2: t.c2 }, '$')}`;
    const gaps = t.columns.some((k) => k.filled < c.n || !k.name), fmtAt = (r: number, k: number) => ({ fmt: c.fmt(t.header + k, t.c1 + r), bold: k === 0 || r === 0 });
    return { kind: 'sheet', sheets: [{ name: `${t.sheet} ditukar`, rows: Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, k): OutCell => { if (c.modern) return { ...(r || k ? {} : { f: `=TRANSPOSE(${gaps ? `IF(${T}="","",${T})` : T})`, spill: true }), ...fmtAt(r, k) }; const g = `INDEX(${T},COLUMN(${a1(r, k)}),ROW(${a1(r, k)}))`; return { f: gaps ? `=IF(${g}="","",${g})` : `=${g}`, ...fmtAt(r, k) }; })) }] };
  },
  explain: () => 'Baris jadi kolom dan kolom jadi baris. Hasilnya ikut berubah kalau tabel asal diubah.',
});
