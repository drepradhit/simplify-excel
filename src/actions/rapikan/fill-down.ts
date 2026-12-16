import type { Scalar } from '../../xlsx/patch/types';
import { anyCol, once } from '../shared';
import { action } from '../types';

export default action({
  id: 'fill-down', category: 'rapikan', label: 'Isi sel kosong dengan nilai di atasnya', keywords: ['fill down', 'isi ke bawah', 'sel gabungan', 'merge'],
  sentence: 'Isi sel kosong di {kolom} dengan nilai di atasnya', fields: { kolom: anyCol('Kolom') }, output: 'column', over: 'kolom',
  build: (i, c) => {
    const filled = once(c, `fill${i.kolom}`, () => { let p: Scalar = ''; return c.rows.map((r) => { const v = c.val(r, i.kolom); return (p = v === null || v === '' ? p : v); }); });
    return { kind: 'column', columns: [{ title: `${c.name(i.kolom)} terisi`, fmt: c.col(i.kolom).fmt, v: (r) => filled[r - c.t.r1]!, f: (r, k) => { const x = c.at(r, i.kolom); return `=IF(${x}="",${r === c.t.r1 ? '""' : c.at(r - 1, k)},${x})`; } }] };
  },
  explain: (i, c) => `Kalau ${c.name(i.kolom)} kosong, isinya diambil dari baris di atasnya.`,
});
