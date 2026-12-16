import { str } from '../ctx';
import { RE, anyCol, countKey, ifBlank, longDigits, once } from '../shared';
import { isBlank, keyOf } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'mark-duplicates', category: 'rapikan', label: 'Tandai duplikat tanpa menghapus', keywords: ['countif', 'kembar', 'ganda', 'dobel', 'duplicate'],
  sentence: 'Tulis {teks} di baris yang {kolom}-nya muncul lebih dari sekali', output: 'column',
  fields: { teks: { kind: 'text', label: 'Tanda', value: 'Duplikat' }, kolom: anyCol('Kolom', RE.code) },
  build: (i, c) => {
    const long = longDigits(c, i.kolom), key = long ? keyOf : countKey, count = once(c, `dup${i.kolom}`, () => { const m = new Map<string, number>(); for (const r of c.rows) { const k = key(c.val(r, i.kolom)); m.set(k, (m.get(k) ?? 0) + 1); } return m; }), R = c.R(i.kolom);
    return { kind: 'column', columns: [{ title: `Cek duplikat ${c.name(i.kolom)}`, heavy: true, v: (r) => { const v = c.val(r, i.kolom); return !isBlank(v) && count.get(key(v))! > 1 ? i.teks : ''; }, f: (r) => { const x = c.at(r, i.kolom); return ifBlank(x, `IF(${long ? `SUMPRODUCT(--(${R}=${x}))` : `COUNTIF(${R},${x})`}>1,${str(i.teks)},"")`); } }] };
  },
  explain: (i, c) => `Menghitung berapa kali tiap ${c.name(i.kolom)} muncul, lalu menandai yang lebih dari sekali.`,
  summary: (v, i) => `${v.filter((x) => x === i.teks).length.toLocaleString('id-ID')} baris duplikat.`,
});
