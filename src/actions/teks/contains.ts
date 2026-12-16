import { str, test } from '../ctx';
import { anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'contains', category: 'teks', label: 'Cek apakah teks mengandung kata', keywords: ['search', 'isnumber search', 'mengandung', 'cari kata'],
  sentence: 'Cek apakah {kolom} mengandung {kata}. Tulis {ya} atau {tidak}', output: 'column',
  fields: { kolom: anyCol('Kolom'), kata: { kind: 'text', label: 'Kata yang dicari' }, ya: { kind: 'text', label: 'Tulisan kalau ada', value: 'Ya' }, tidak: { kind: 'text', label: 'Tulisan kalau tidak', value: 'Tidak', space: true } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `Ada "${i.kata}"`, f: (r) => `=IF(${test(c, { c: i.kolom, op: 'contains', v: i.kata }, c.at(r, i.kolom))},${str(i.ya)},${str(i.tidak)})` }] }),
  explain: (i, c) => `Mencari "${i.kata}" di mana saja dalam ${c.name(i.kolom)}. Besar kecil huruf diabaikan.`,
  summary: (v, i) => `${v.filter((x) => x === i.ya).length.toLocaleString('id-ID')} baris mengandung "${i.kata}".`,
});
