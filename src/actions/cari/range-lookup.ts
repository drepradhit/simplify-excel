import { ifBlank, numCol, otherCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'range-lookup', category: 'cari', label: 'Cari nilai berdasarkan rentang (tarif, grade)', keywords: ['lookup', 'vlookup true', 'tarif bertingkat', 'grade', 'ongkir', 'range'],
  sentence: 'Cocokkan {nilai} dengan {batas} di {tabel}, lalu ambil {hasil}', output: 'column',
  fields: { nilai: numCol('Kolom angka'), tabel: { kind: 'table', label: 'Tabel tarif' }, batas: otherCol('Kolom batas bawah'), hasil: otherCol('Kolom hasil') },
  validate: (i, c) => { if (i.batas === null) return []; const o = c.other!, v = c.rowsOf(o).map((r) => c.val(r, i.batas, o.sheet)); return v.some((x, j) => typeof x !== 'number' || (j > 0 && x < (v[j - 1] as number))) ? [{ level: 'error', field: 'batas', text: `${c.name(i.batas, o)} harus berupa angka dan urut dari kecil ke besar. Urutkan dulu tabel tarifnya.` }] : []; },
  build: (i, c) => ({ kind: 'column', columns: [{ title: c.name(i.hasil, c.other!), fmt: c.col(i.hasil, c.other!).fmt, f: (r) => ifBlank(c.at(r, i.nilai), `IFERROR(LOOKUP(${c.at(r, i.nilai)},${c.O(i.batas)},${c.O(i.hasil)}),"Di bawah batas terendah")`) }] }),
  explain: (i, c) => `Mencari batas bawah terbesar yang tidak melebihi ${c.name(i.nilai)}, lalu mengambil ${c.name(i.hasil, c.other!)} di baris itu.`,
});
