import { str } from '../ctx';
import { anyCol, ifBlank, text } from '../shared';
import { action } from '../types';

export default action({
  id: 'replace-text', category: 'rapikan', label: 'Cari dan ganti teks', keywords: ['substitute', 'find replace', 'ganti kata', 'ubah kata'],
  sentence: 'Di {kolom}, ganti {cari} dengan {ganti}', output: 'column', over: 'kolom',
  fields: { kolom: anyCol('Kolom'), cari: { kind: 'text', label: 'Yang dicari' }, ganti: { kind: 'text', label: 'Penggantinya', space: true } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} (diganti)`, v: (r) => { const v = c.val(r, i.kolom); return typeof v === 'string' ? v.split(i.cari).join(i.ganti) : v; }, f: (r) => ifBlank(c.at(r, i.kolom), `SUBSTITUTE(${c.at(r, i.kolom)},${str(i.cari)},${str(i.ganti)})`) }] }),
  validate: (i, c) => (i.kolom !== null && i.cari && !c.rows.some((r) => text(c.val(r, i.kolom)).includes(i.cari)) ? [{ level: 'warn', field: 'cari', text: `"${i.cari}" tidak ada di kolom ${c.name(i.kolom)}. Besar kecil hurufnya harus sama.` }] : []),
  explain: (i, c) => `Mengganti setiap "${i.cari}" di ${c.name(i.kolom)} dengan ${i.ganti ? `"${i.ganti}"` : 'kosong'}. Besar kecil huruf berpengaruh.`,
});
