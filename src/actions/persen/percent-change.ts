import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'percent-change', category: 'persen', label: 'Naik atau turun berapa persen', keywords: ['growth', 'pertumbuhan', 'kenaikan', 'penurunan', 'perubahan'],
  sentence: 'Hitung perubahan dari {lama} ke {baru}', fields: { lama: numCol('Nilai lama', /lama|sebelum|lalu|old|awal/i), baru: numCol('Nilai baru', /baru|sesudah|sekarang|new|akhir/i) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Perubahan', fmt: '+0.0%;-0.0%;0.0%', f: (r) => { const a = c.at(r, i.lama), b = c.at(r, i.baru); return `=IF(${a}=0,"",(${b}-${a})/${a})`; } }] }),
  explain: (i, c) => `Selisih ${c.name(i.baru)} dan ${c.name(i.lama)} dibagi ${c.name(i.lama)}. Dikosongkan kalau nilai lamanya 0.`,
});
