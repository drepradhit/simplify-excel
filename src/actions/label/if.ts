import { describe, str, test } from '../ctx';
import { anyCol, ifBlank } from '../shared';
import { action } from '../types';

const OPS: [string, string][] = [['>=', 'minimal'], ['>', 'lebih dari'], ['<=', 'maksimal'], ['<', 'kurang dari'], ['=', 'sama dengan'], ['<>', 'tidak sama dengan'], ['contains', 'mengandung']];
export default action({
  id: 'if', category: 'label', label: 'Kasih label kalau memenuhi syarat', keywords: ['if', 'jika', 'lulus', 'status', 'kondisi'],
  sentence: 'Kalau {kolom} {op} {nilai}, tulis {ya}. Selain itu tulis {tidak}', output: 'column',
  fields: { kolom: anyCol('Kolom yang dicek', /nilai|skor|score/i), op: { kind: 'choice', label: 'Syarat', options: OPS }, nilai: { kind: 'text', label: 'Pembanding' }, ya: { kind: 'text', label: 'Label kalau memenuhi', value: 'Lulus' }, tidak: { kind: 'text', label: 'Label kalau tidak', value: 'Tidak lulus', space: true } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Keterangan', f: (r) => ifBlank(c.at(r, i.kolom), `IF(${test(c, { c: i.kolom, op: i.op, v: i.nilai }, c.at(r, i.kolom))},${str(i.ya)},${str(i.tidak)})`) }] }),
  explain: (i, c) => `Menulis "${i.ya}" kalau ${describe(c, [{ c: i.kolom, op: i.op, v: i.nilai }])}. Sel kosong dilewati.`,
});
