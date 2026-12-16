import { str } from '../ctx';
import { action } from '../types';

export default action({
  id: 'join', category: 'teks', label: 'Gabungkan beberapa kolom', keywords: ['concatenate', 'concat', 'textjoin', 'satukan', 'gabung', '&'],
  sentence: 'Gabungkan {kolom} dengan pemisah {pemisah}', output: 'column',
  fields: { kolom: { kind: 'cols', label: 'Kolom yang digabung', min: 2 }, pemisah: { kind: 'text', label: 'Pemisah', value: ' ', space: true } },
  build: (i, c) => {
    const K = i.kolom as number[], s = str(i.pemisah), gaps = K.some((k) => c.col(k).filled < c.n), val = (r: number, k: number) => (c.col(k).type === 'date' ? `TEXT(${c.at(r, k)},"dd/mm/yyyy")` : c.at(r, k));
    const run = K.every((k, j) => !j || k === K[j - 1]! + 1) && K.every((k) => c.col(k).type !== 'date');
    return { kind: 'column', columns: [{ title: K.map((k) => c.name(k)).join(' '), width: 180, f: (r) => {
      if (c.modern) return `=TEXTJOIN(${s},TRUE,${run ? `${c.at(r, K[0]!)}:${c.at(r, K.at(-1)!)}` : K.map((k) => (c.col(k).type === 'date' ? `IF(${c.at(r, k)}="","",${val(r, k)})` : c.at(r, k))).join(',')})`;
      if (!gaps || !i.pemisah) return `=${K.map((k) => val(r, k)).join(i.pemisah ? `&${s}&` : '&')}`;
      return `=MID(${K.map((k) => `IF(${c.at(r, k)}="","",${s}&${val(r, k)})`).join('&')},${i.pemisah.length + 1},9999)`;
    } }] };
  },
  explain: (i, c) => `Menyambung ${(i.kolom as number[]).map((k) => c.name(k)).join(', ')} jadi satu tulisan. Sel kosong dilewati.`,
});
