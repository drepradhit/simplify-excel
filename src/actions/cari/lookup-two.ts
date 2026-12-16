import { str } from '../ctx';
import { anyCol, once, otherCol } from '../shared';
import { keyOf } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'lookup-two', category: 'cari', label: 'Ambil data dengan dua kunci', keywords: ['index match dua syarat', 'xlookup dua kolom', 'vlookup 2 kriteria'],
  sentence: 'Cocokkan {a} dan {b} dengan {a2} dan {b2} di {tabel}, lalu ambil {ambil}. Kalau tidak ketemu, isi {kosong}', output: 'column',
  fields: { a: anyCol('Kunci pertama'), b: anyCol('Kunci kedua'), tabel: { kind: 'table', label: 'Tabel sumber' }, a2: otherCol('Kunci pertama di tabel sumber', 'a'), b2: otherCol('Kunci kedua di tabel sumber', 'b'), ambil: otherCol('Kolom yang diambil'), kosong: { kind: 'text', label: 'Isi kalau tidak ketemu', value: 'Tidak ditemukan', space: true } },
  build: (i, c) => {
    const o = c.other!, nf = str(i.kosong), key = (a: any, b: any) => `${keyOf(a)}\u0001${keyOf(b)}`;
    const idx = once(c, `two${i.a2},${i.b2}`, () => { const m = new Map<string, number>(); for (const r of c.rowsOf(o)) { const k = key(c.val(r, i.a2, o.sheet), c.val(r, i.b2, o.sheet)); if (!m.has(k)) m.set(k, r); } return m; });
    const m = (r: number) => `(${c.O(i.a2)}=${c.at(r, i.a)})*(${c.O(i.b2)}=${c.at(r, i.b)})`;
    return { kind: 'column', columns: [{ title: c.name(i.ambil, o), fmt: c.col(i.ambil, o).fmt, heavy: true, v: (r) => { const h = idx.get(key(c.val(r, i.a), c.val(r, i.b))); return h === undefined ? i.kosong : (c.val(h, i.ambil, o.sheet) ?? 0); }, f: (r) => (c.modern ? `=XLOOKUP(1,${m(r)},${c.O(i.ambil)},${nf})` : `=IFERROR(INDEX(${c.O(i.ambil)},MATCH(1,INDEX(${m(r)},0),0)),${nf})`) }] };
  },
  explain: (i, c) => `Mencari baris di sheet ${c.other!.sheet} yang ${c.name(i.a2, c.other!)} dan ${c.name(i.b2, c.other!)}-nya sama-sama cocok, lalu mengambil ${c.name(i.ambil, c.other!)}.`,
  summary: (v, i) => { const n = v.filter((x) => x === i.kosong).length; return n ? `${n.toLocaleString('id-ID')} baris tidak ketemu pasangannya.` : 'Semua baris ketemu pasangannya.'; },
});
