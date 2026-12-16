import { str } from '../ctx';
import { anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'mark-empty', category: 'label', label: 'Tandai sel kosong', keywords: ['isblank', 'kosong', 'belum diisi', 'lengkap'],
  sentence: 'Tulis {teks} di baris yang {kolom}-nya kosong', output: 'column',
  fields: { teks: { kind: 'text', label: 'Tanda', value: 'Belum diisi' }, kolom: anyCol('Kolom') },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `Cek ${c.name(i.kolom)}`, f: (r) => `=IF(TRIM(${c.at(r, i.kolom)})="",${str(i.teks)},"")` }] }),
  explain: (i, c) => `Menulis "${i.teks}" kalau ${c.name(i.kolom)} kosong atau cuma berisi spasi.`,
  summary: (v, i) => `${v.filter((x) => x === i.teks).length.toLocaleString('id-ID')} baris masih kosong.`,
});
