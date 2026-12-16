import { str } from '../ctx';
import { RE, anyCol, countKey, ifBlank, once, otherCol } from '../shared';
import { isBlank } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'exists', category: 'cari', label: 'Cek apakah data ini ada di daftar lain', keywords: ['countif', 'match', 'ada atau tidak', 'cek data', 'isna'],
  sentence: 'Cek apakah {kolom} ada di {lain} pada {tabel}. Tulis {ya} atau {tidak}', output: 'column',
  fields: { kolom: anyCol('Kolom yang dicek', RE.code), tabel: { kind: 'table', label: 'Tabel pembanding' }, lain: otherCol('Kolom pembanding', 'kolom'), ya: { kind: 'text', label: 'Tulisan kalau ada', value: 'Ada' }, tidak: { kind: 'text', label: 'Tulisan kalau tidak ada', value: 'Tidak ada', space: true } },
  build: (i, c) => {
    const o = c.other!, set = once(c, `set${i.lain}`, () => new Set(c.rowsOf(o).map((r) => countKey(c.val(r, i.lain, o.sheet)))));
    return { kind: 'column', columns: [{ title: `${c.name(i.kolom)} di ${o.sheet}`, heavy: true, v: (r) => { const v = c.val(r, i.kolom); return isBlank(v) ? '' : set.has(countKey(v)) ? i.ya : i.tidak; }, f: (r) => ifBlank(c.at(r, i.kolom), `IF(COUNTIF(${c.O(i.lain)},${c.at(r, i.kolom)})>0,${str(i.ya)},${str(i.tidak)})`) }] };
  },
  explain: (i, c) => `Menghitung berapa kali ${c.name(i.kolom)} muncul di ${c.name(i.lain, c.other!)}. Kalau lebih dari nol, tulis "${i.ya}".`,
  summary: (v, i) => `${v.filter((x) => x === i.tidak).length.toLocaleString('id-ID')} baris tidak ada di daftar pembanding.`,
});
