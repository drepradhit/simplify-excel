import { anyCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'trim', category: 'rapikan', label: 'Rapikan spasi berlebih', keywords: ['trim', 'spasi', 'spasi ganda', 'whitespace'],
  sentence: 'Rapikan spasi di {kolom}', fields: { kolom: anyCol('Kolom teks') }, output: 'column', over: 'kolom',
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} rapi`, v: (r) => { const v = c.val(r, i.kolom); return typeof v === 'string' ? v.replace(/ /g, ' ').replace(/ +/g, ' ').replace(/^ | $/g, '') : v; }, f: (r) => ifBlank(c.at(r, i.kolom), `TRIM(SUBSTITUTE(${c.at(r, i.kolom)},CHAR(160)," "))`) }] }),
  explain: (i, c) => `Membuang spasi di awal dan akhir ${c.name(i.kolom)}, dan menyisakan satu spasi di antara kata.`,
});
