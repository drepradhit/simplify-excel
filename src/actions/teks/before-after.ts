import { str } from '../ctx';
import { anyCol, ifBlank } from '../shared';
import { action } from '../types';

export default action({
  id: 'before-after', category: 'teks', label: 'Ambil teks sebelum atau sesudah tanda', keywords: ['textbefore', 'textafter', 'find', 'sebelum', 'sesudah', 'email'],
  sentence: 'Ambil teks {sisi} tanda {tanda} di {kolom}', output: 'column',
  fields: { sisi: { kind: 'choice', label: 'Sisi', options: [['before', 'sebelum'], ['after', 'sesudah']] }, tanda: { kind: 'text', label: 'Tanda', value: '-' }, kolom: anyCol('Kolom') },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} ${i.sisi === 'before' ? 'sebelum' : 'sesudah'} ${i.tanda}`, f: (r) => { const x = c.at(r, i.kolom), s = str(i.tanda); return c.modern ? ifBlank(x, `${i.sisi === 'before' ? 'TEXTBEFORE' : 'TEXTAFTER'}(${x},${s},1,0,0,"")`) : i.sisi === 'before' ? `=IFERROR(LEFT(${x},FIND(${s},${x})-1),"")` : `=IFERROR(MID(${x},FIND(${s},${x})+${i.tanda.length},LEN(${x})),"")`; } }] }),
  explain: (i, c) => `Mencari "${i.tanda}" pertama di ${c.name(i.kolom)}, lalu mengambil tulisan ${i.sisi === 'before' ? 'sebelumnya' : 'sesudahnya'}. Kosong kalau tandanya tidak ada.`,
});
