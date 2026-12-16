import type { Input } from '../types';
import { anyCol, ifBlank } from '../shared';
import { MONTH_NAMES, dateParts, isBlank, parseDate } from '../../detect/values';
import { action } from '../types';
import type { Ctx } from '../ctx';

const orderOf = (i: Input, c: Ctx) => { const o = i.urutan === 'auto' ? c.col(i.kolom).dateOrder : i.urutan; return o as 'dmy' | 'mdy' | 'ymd' | 'ambiguous'; };
/** Rumus hanya bisa membaca tanggal yang seluruhnya angka dengan tahun 4 digit. */
const numeric = (i: Input, c: Ctx) => { const re = orderOf(i, c) === 'ymd' ? /^\s*\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\s*$/ : /^\s*\d{1,2}[-/.]\d{1,2}[-/.]\d{4}\s*$/; return c.rows.every((r) => { const v = c.val(r, i.kolom); return typeof v !== 'string' || isBlank(v) || re.test(v); }); };
export default action({
  id: 'text-to-date', category: 'rapikan', label: 'Ubah teks jadi tanggal', keywords: ['datevalue', 'date', 'tanggal teks', 'format tanggal'],
  sentence: 'Ubah {kolom} jadi tanggal, dibaca dengan urutan {urutan}', output: 'column', over: 'kolom', values: (i, c) => i.kolom !== null && !numeric(i, c),
  fields: { kolom: anyCol('Kolom', /tanggal|tgl|date/i), urutan: { kind: 'choice', label: 'Urutan', options: [['auto', 'otomatis'], ['dmy', 'hari, bulan, tahun'], ['mdy', 'bulan, hari, tahun']] } },
  validate: (i, c) => {
    if (i.kolom === null) return []; const o = orderOf(i, c);
    if (o === 'ambiguous') { const s = c.rows.map((r) => c.val(r, i.kolom)).find((v) => typeof v === 'string' && dateParts(v)?.order === 'ambiguous') as string | undefined, p = s ? dateParts(s)! : null; return [{ level: 'error', field: 'urutan', text: p ? `"${s}" bisa berarti ${p.a} ${MONTH_NAMES[p.b - 1]} atau ${p.b} ${MONTH_NAMES[p.a - 1]}. Pilih urutannya.` : 'Urutan tanggal di kolom ini campur. Pilih urutannya.' }]; }
    const bad = c.rows.filter((r) => { const v = c.val(r, i.kolom); return typeof v === 'string' && !isBlank(v) && parseDate(v, o === 'mdy' ? 'mdy' : 'dmy') === null; }).length;
    return bad ? [{ level: 'warn', field: 'kolom', text: `${bad.toLocaleString('id-ID')} sel tidak bisa dibaca sebagai tanggal, jadi dibiarkan seperti aslinya.` }] : [];
  },
  build: (i, c) => {
    const o = orderOf(i, c), js = o === 'mdy' ? 'mdy' : 'dmy';
    const v = (r: number) => { const x = c.val(r, i.kolom); return typeof x === 'string' ? (parseDate(x, js) ?? x) : x; };
    const f = (r: number) => { const x = c.at(r, i.kolom), t = `SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(TRIM(${x}),"-","/"),".","/"),"/",REPT(" ",20))`, p = (n: number) => `TRIM(MID(${t},${n * 20 + 1},20))`, [y, m, d] = o === 'ymd' ? [0, 1, 2] : o === 'mdy' ? [2, 0, 1] : [2, 1, 0]; return ifBlank(x, `IF(ISNUMBER(${x}),${x},DATE(${p(y!)},${p(m!)},${p(d!)}))`); };
    return { kind: 'column', columns: [{ title: `${c.name(i.kolom)} (tanggal)`, fmt: 'dd/mm/yyyy', v, ...(numeric(i, c) ? { f } : {}) }] };
  },
  explain: (i, c) => `Memotong tulisan di ${c.name(i.kolom)} jadi hari, bulan, dan tahun, lalu menyusunnya jadi tanggal yang bisa dihitung.`,
});
