import type { Issue } from '../types';
import { str } from '../ctx';
import { RE, anyCol, indexOf, otherCol } from '../shared';
import { keyOf } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'lookup', category: 'cari', label: 'Ambil data dari tabel lain', keywords: ['vlookup', 'xlookup', 'index match', 'hlookup', 'cocokkan', 'tarik data', 'gabung tabel'],
  sentence: 'Cocokkan {kunci} dengan {kunciLain} di {tabel}, lalu ambil {ambil}. Kalau tidak ketemu, isi {kosong}', output: 'column',
  fields: { kunci: anyCol('Kolom pencocok', RE.code), tabel: { kind: 'table', label: 'Tabel sumber' }, kunciLain: otherCol('Kolom pencocok di tabel sumber', 'kunci'), ambil: { kind: 'cols', from: 'other', label: 'Kolom yang diambil' }, kosong: { kind: 'text', label: 'Isi kalau tidak ketemu', value: 'Tidak ditemukan', space: true } },
  validate: (i, c) => {
    if (i.kunci === null || i.kunciLain === null) return [];
    const o = c.other!, a = c.col(i.kunci), b = c.col(i.kunciLain, o), out: Issue[] = [], idx = indexOf(c, i.kunciLain, o), dup = [...idx.values()].filter((x) => x.length > 1).length;
    if (dup) out.push({ level: 'warn', field: 'kunciLain', text: `${dup.toLocaleString('id-ID')} isi ${b.label} muncul lebih dari sekali di sheet ${o.sheet}. Yang diambil baris pertama.` });
    if (a.type === 'number' && !a.textNumbers && b.textNumbers) out.push({ level: 'warn', field: 'kunciLain', text: `${b.label} di sheet ${o.sheet} tersimpan sebagai teks, sedangkan ${a.label} berupa angka. Keduanya tidak akan cocok.`, fixes: [{ label: 'Ubah jadi angka', run: { type: 'toNumber', c: i.kunciLain, style: b.numStyle === 'id' ? 'id' : 'en', sheet: o.sheet } }] });
    if (b.type === 'number' && !b.textNumbers && a.textNumbers) out.push({ level: 'warn', field: 'kunci', text: `${a.label} tersimpan sebagai teks, sedangkan di sheet ${o.sheet} berupa angka. Keduanya tidak akan cocok.`, fixes: [{ label: 'Ubah jadi angka', run: { type: 'toNumber', c: i.kunci, style: a.numStyle === 'id' ? 'id' : 'en', sheet: c.t.sheet } }] });
    for (const k of i.ambil as number[]) { const n = o.r2 - o.r1 + 1 - c.col(k, o).filled; if (n > 0) out.push({ level: 'warn', field: 'ambil', text: `${n.toLocaleString('id-ID')} sel kosong di kolom ${c.name(k, o)} akan tampil sebagai 0.` }); }
    return out;
  },
  build: (i, c) => {
    const o = c.other!, idx = indexOf(c, i.kunciLain, o), nf = str(i.kosong);
    return { kind: 'column', columns: (i.ambil as number[]).map((k) => ({
      title: c.name(k, o), fmt: c.col(k, o).fmt, heavy: true,
      v: (r) => { const hit = idx.get(keyOf(c.val(r, i.kunci)))?.[0]; return hit === undefined ? i.kosong : (c.val(hit, k, o.sheet) ?? 0); },
      f: (r) => (c.modern ? `=XLOOKUP(${c.at(r, i.kunci)},${c.O(i.kunciLain)},${c.O(k)},${nf})` : `=IFERROR(INDEX(${c.O(k)},MATCH(${c.at(r, i.kunci)},${c.O(i.kunciLain)},0)),${nf})`),
    })) };
  },
  explain: (i, c) => `Mencari ${c.name(i.kunci)} di kolom ${c.name(i.kunciLain, c.other!)} pada sheet ${c.other!.sheet}, lalu mengambil ${i.ambil.map((k: number) => c.name(k, c.other!)).join(', ')} dari baris yang sama.`,
  summary: (v, i) => { const n = v.filter((x) => x === i.kosong).length; return n ? `${n.toLocaleString('id-ID')} sel tidak ketemu pasangannya.` : 'Semua baris ketemu pasangannya.'; },
});
