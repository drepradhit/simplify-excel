import { blankRow, rowsSheet } from '../shared';
import { keyOf } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'dedupe', category: 'rapikan', label: 'Hapus baris duplikat', keywords: ['remove duplicates', 'kembar', 'ganda', 'dobel', 'unik'],
  sentence: 'Hapus baris yang {kolom}-nya kembar, sisakan yang {sisa}', output: 'sheet', values: true,
  fields: { kolom: { kind: 'cols', label: 'Kolom penentu kembar', all: true }, sisa: { kind: 'choice', label: 'Yang disisakan', options: [['first', 'pertama'], ['last', 'terakhir']] } },
  build: (i, c) => {
    const last = new Map<string, number>(), key = (r: number) => (i.kolom as number[]).map((k) => keyOf(c.val(r, k))).join('\u0001');
    for (const r of c.rows) { if (blankRow(c, r)) continue; const k = key(r); if (i.sisa === 'last' || !last.has(k)) last.set(k, r); }
    return { kind: 'sheet', sheets: [rowsSheet(c, `${c.t.sheet} tanpa duplikat`, [...last.values()].sort((a, b) => a - b))] };
  },
  explain: (i, c) => `Dua baris dianggap kembar kalau ${(i.kolom as number[]).map((k) => c.name(k)).join(', ')} sama. Besar kecil huruf diabaikan. Data aslinya tidak diubah.`,
});
