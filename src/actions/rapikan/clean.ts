import { anyCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'clean', category: 'rapikan', label: 'Hapus karakter aneh', keywords: ['clean', 'enter', 'baris baru', 'karakter tak terlihat'],
  sentence: 'Hapus karakter tak terlihat dari {kolom}', fields: { kolom: anyCol('Kolom') }, output: 'column', over: 'kolom',
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} bersih`, v: (r) => { const v = c.val(r, i.kolom); return typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, '') : v; }, f: (r) => ifBlank(c.at(r, i.kolom), `CLEAN(${c.at(r, i.kolom)})`) }] }),
  explain: (i, c) => `Membuang karakter kontrol di ${c.name(i.kolom)}, misalnya ganti baris dan sisa salinan dari aplikasi lain.`,
});
