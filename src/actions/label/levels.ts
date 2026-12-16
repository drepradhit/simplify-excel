import type { Level } from '../types';
import { numText, str } from '../ctx';
import { numCol } from '../shared';
import { parseNumber } from '../../detect/values';
import { action } from '../types';

const num = (s: string) => parseNumber(s, 'id') ?? Number(s);
export default action({
  id: 'levels', category: 'label', label: 'Label bertingkat (A, B, C, D)', keywords: ['if bertingkat', 'nested if', 'ifs', 'grade', 'predikat', 'huruf'],
  sentence: 'Beri label {kolom} menurut tingkatan {tingkat}', output: 'column',
  fields: { kolom: numCol('Kolom angka', /nilai|skor|score|akhir/i), tingkat: { kind: 'levels', label: 'Tingkatan', value: [{ min: '85', label: 'A' }, { min: '75', label: 'B' }, { min: '65', label: 'C' }, { min: '', label: 'D' }] } },
  validate: (i) => { const v = (i.tingkat as Level[]).slice(0, -1).map((x) => num(x.min)); return v.some((x, j) => j > 0 && x >= v[j - 1]!) ? [{ level: 'error', field: 'tingkat', text: 'Batasnya harus urut dari yang terbesar ke yang terkecil.' }] : []; },
  build: (i, c) => {
    const L = i.tingkat as Level[], top = L.slice(0, -1), last = str(L.at(-1)!.label);
    return { kind: 'column', columns: [{ title: 'Predikat', f: (r) => { const x = c.at(r, i.kolom), body = c.modern ? `IFS(${top.map((l) => `${x}>=${numText(num(l.min))},${str(l.label)},`).join('')}TRUE,${last})` : top.reduceRight((acc, l) => `IF(${x}>=${numText(num(l.min))},${str(l.label)},${acc})`, last); return `=IF(ISNUMBER(${x}),${body},"")`; } }] };
  },
  explain: (i, c) => `Mengecek ${c.name(i.kolom)} dari batas tertinggi: ${(i.tingkat as Level[]).map((l, j, a) => (j < a.length - 1 ? `minimal ${l.min} jadi ${l.label}` : `sisanya ${l.label}`)).join(', ')}.`,
});
