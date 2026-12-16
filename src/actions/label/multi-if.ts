import type { Cond } from '../types';
import { describe, str, test } from '../ctx';
import { action } from '../types';

export default action({
  id: 'multi-if', category: 'label', label: 'Label dengan beberapa syarat sekaligus', keywords: ['if and', 'if or', 'dan', 'atau', 'beberapa syarat'],
  sentence: 'Kalau {mode} syarat ini terpenuhi: {syarat}, tulis {ya}. Selain itu tulis {tidak}', output: 'column',
  fields: { mode: { kind: 'choice', label: 'Gabungan syarat', options: [['AND', 'semua'], ['OR', 'salah satu']] }, syarat: { kind: 'conds', label: 'Syarat' }, ya: { kind: 'text', label: 'Label kalau memenuhi', value: 'Ya' }, tidak: { kind: 'text', label: 'Label kalau tidak', value: 'Tidak', space: true } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Keterangan', f: (r) => `=IF(${i.mode}(${(i.syarat as Cond[]).map((k) => test(c, k, c.at(r, k.c!))).join(',')}),${str(i.ya)},${str(i.tidak)})` }] }),
  explain: (i, c) => `Menulis "${i.ya}" kalau ${describe(c, i.syarat, i.mode === 'AND' ? ' dan ' : ' atau ')}.`,
});
