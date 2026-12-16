import { RE, anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'take', category: 'teks', label: 'Ambil beberapa huruf dari kiri, kanan, atau tengah', keywords: ['left', 'right', 'mid', 'potong teks', 'ambil karakter'],
  sentence: (i) => `Ambil {n} huruf dari {sisi}${i.sisi === 'MID' ? ', mulai huruf ke {mulai},' : ''} di {kolom}`, output: 'column',
  fields: { n: { kind: 'num', label: 'Jumlah huruf', value: 3, min: 1, int: true }, sisi: { kind: 'choice', label: 'Sisi', options: [['LEFT', 'kiri'], ['RIGHT', 'kanan'], ['MID', 'tengah']] }, mulai: { kind: 'num', label: 'Mulai huruf ke', value: 2, min: 1, int: true, when: (i) => i.sisi === 'MID' }, kolom: anyCol('Kolom', RE.code) },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `Potongan ${c.name(i.kolom)}`, f: (r) => `=${i.sisi}(${c.at(r, i.kolom)},${i.sisi === 'MID' ? `${i.mulai},` : ''}${i.n})` }] }),
  explain: (i, c) => `Mengambil ${i.n} huruf ${i.sisi === 'LEFT' ? 'pertama' : i.sisi === 'RIGHT' ? 'terakhir' : `mulai huruf ke-${i.mulai}`} dari ${c.name(i.kolom)}. Hasilnya teks.`,
});
