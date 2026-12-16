import { RE, anyCol, indexOf, numCol, once } from '../shared';
import { isBlank, keyOf } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'rank-group', category: 'urut', label: 'Peringkat per kelompok', keywords: ['ranking per kelas', 'countifs rank', 'juara kelas', 'peringkat per cabang'],
  sentence: 'Beri peringkat {kolom} di dalam tiap {kelompok}', fields: { kolom: numCol('Kolom angka', /nilai|total|skor|akhir/i), kelompok: anyCol('Kolom kelompok', RE.group) }, output: 'column',
  build: (i, c) => { const by = once(c, `rg${i.kolom},${i.kelompok}`, () => { const m = new Map<string, Map<number, number>>(); for (const [k, rows] of indexOf(c, i.kelompok)) { const p = new Map<number, number>(); rows.map((r) => c.val(r, i.kolom)).filter((v): v is number => typeof v === 'number').sort((a, b) => b - a).forEach((v, j) => { if (!p.has(v)) p.set(v, j + 1); }); m.set(k, p); } return m; }); return { kind: 'column', columns: [{ title: `Peringkat per ${c.name(i.kelompok)}`, fmt: '0', heavy: true, v: (r) => { const v = c.val(r, i.kolom), g = c.val(r, i.kelompok); return typeof v === 'number' && !isBlank(g) ? by.get(keyOf(g))!.get(v)! : ''; }, f: (r) => { const x = c.at(r, i.kolom), g = c.at(r, i.kelompok); return `=IF(AND(ISNUMBER(${x}),${g}<>""),COUNTIFS(${c.R(i.kelompok)},${g},${c.R(i.kolom)},">"&${x})+1,"")`; } }] }; },
  explain: (i, c) => `Menghitung berapa baris di ${c.name(i.kelompok)} yang sama yang ${c.name(i.kolom)}-nya lebih besar, lalu ditambah 1.`,
});
