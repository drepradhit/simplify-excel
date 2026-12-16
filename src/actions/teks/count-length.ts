import { anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'count-length', category: 'teks', label: 'Hitung jumlah huruf atau kata', keywords: ['len', 'panjang teks', 'jumlah karakter', 'jumlah kata'],
  sentence: 'Hitung jumlah {apa} di {kolom}', output: 'column',
  fields: { apa: { kind: 'choice', label: 'Yang dihitung', options: [['huruf', 'huruf'], ['kata', 'kata']] }, kolom: anyCol('Kolom') },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `Jumlah ${i.apa} ${c.name(i.kolom)}`, f: (r) => { const x = c.at(r, i.kolom), t = `TRIM(${x})`; return i.apa === 'huruf' ? `=LEN(${x})` : `=IF(${t}="",0,LEN(${t})-LEN(SUBSTITUTE(${t}," ",""))+1)`; } }] }),
  explain: (i, c) => (i.apa === 'huruf' ? `Menghitung semua karakter di ${c.name(i.kolom)}, termasuk spasi.` : `Menghitung kata di ${c.name(i.kolom)} dari jumlah spasinya.`),
});
