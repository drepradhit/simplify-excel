import type { Input, Issue } from '../types';
import { RE, anyCol, ifBlank } from '../shared';
import { isBlank, parseNumber } from '../../detect/values';
import { action } from '../types';
import type { Ctx } from '../ctx';

const styleOf = (i: Input, c: Ctx) => (i.gaya === 'auto' ? c.col(i.kolom).numStyle : i.gaya) as 'id' | 'en' | 'ambiguous';
export default action({
  id: 'text-to-number', category: 'rapikan', label: 'Ubah teks jadi angka', keywords: ['value', 'numbervalue', 'angka jadi teks', 'segitiga hijau', 'tidak bisa dijumlah'], minExcel: '2013',
  sentence: 'Ubah {kolom} jadi angka, dibaca dengan format {gaya}', output: 'column', over: 'kolom',
  fields: { kolom: anyCol('Kolom', RE.total), gaya: { kind: 'choice', label: 'Format angka', options: [['auto', 'otomatis'], ['id', '1.234,56'], ['en', '1,234.56']] } },
  validate: (i, c) => {
    if (i.kolom === null) return []; const out: Issue[] = [], s = styleOf(i, c);
    if (s === 'ambiguous') return [{ level: 'error', field: 'gaya', text: 'Titik di kolom ini bisa berarti ribuan atau desimal. Pilih format angkanya.' }];
    const bad = c.rows.filter((r) => { const v = c.val(r, i.kolom); return typeof v === 'string' && !isBlank(v) && parseNumber(v, s) === null; }).length;
    if (bad) out.push({ level: 'warn', field: 'kolom', text: `${bad.toLocaleString('id-ID')} sel bukan angka, jadi dibiarkan seperti aslinya.` });
    return out;
  },
  build: (i, c) => { const s = styleOf(i, c) === 'en' ? 'en' : 'id', sep = s === 'id' ? '",","."' : '".",","'; return { kind: 'column', columns: [{ title: `${c.name(i.kolom)} (angka)`, fmt: '#,##0.##'.replace('.##', c.rows.some((r) => { const v = c.val(r, i.kolom), n = typeof v === 'string' ? parseNumber(v, s) : v; return typeof n === 'number' && n % 1 !== 0; }) ? '.00' : ''), v: (r) => { const v = c.val(r, i.kolom); return typeof v === 'string' ? (parseNumber(v, s) ?? v) : v; }, f: (r) => { const x = c.at(r, i.kolom); return ifBlank(x, `IF(ISNUMBER(${x}),${x},IFERROR(NUMBERVALUE(SUBSTITUTE(SUBSTITUTE(UPPER(${x}),"RP.",""),"RP",""),${sep}),${x}))`); } }] }; },
  explain: (i, c) => `Membaca tulisan di ${c.name(i.kolom)} sebagai angka. Awalan Rp dan pemisah ribuan ikut dibersihkan.`,
});
