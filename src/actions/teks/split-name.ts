import { RE, anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'split-name', category: 'teks', label: 'Pisahkan nama depan dan belakang', keywords: ['nama depan', 'nama belakang', 'left', 'find', 'split nama'],
  sentence: 'Pisahkan {nama} jadi nama depan dan belakang', fields: { nama: anyCol('Kolom nama', RE.name) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Nama depan', width: 110, f: (r) => { const t = `TRIM(${c.at(r, i.nama)})`; return `=LEFT(${t},FIND(" ",${t}&" ")-1)`; } }, { title: 'Nama belakang', width: 150, f: (r) => { const t = `TRIM(${c.at(r, i.nama)})`; return `=MID(${t},FIND(" ",${t}&" ")+1,LEN(${t}))`; } }] }),
  explain: (i, c) => `Kata pertama di ${c.name(i.nama)} jadi nama depan, sisanya jadi nama belakang. Nama satu kata tidak punya nama belakang.`,
});
