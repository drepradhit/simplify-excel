import { RE, dateCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'work-hours', category: 'tanggal', label: 'Hitung jam kerja, termasuk lewat tengah malam', keywords: ['jam kerja', 'lembur', 'absensi', 'shift malam', 'durasi jam'],
  sentence: 'Hitung lama kerja dari {masuk} sampai {pulang}', fields: { masuk: dateCol('Jam masuk', RE.start), pulang: dateCol('Jam pulang', RE.end) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Lama kerja', fmt: '[h]:mm', f: (r) => { const a = c.at(r, i.masuk), b = c.at(r, i.pulang); return `=IF(OR(${a}="",${b}=""),"",MOD(${b}-${a},1))`; } }] }),
  explain: (i, c) => `${c.name(i.pulang)} dikurangi ${c.name(i.masuk)}. Kalau pulangnya lewat tengah malam, tetap dihitung benar sampai 24 jam.`,
});
