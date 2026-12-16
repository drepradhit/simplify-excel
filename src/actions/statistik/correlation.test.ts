import { expect, test } from 'vitest';
import { run } from '../../../tests/harness';
import a from './correlation';

test('acuan CORREL dari dokumentasi Microsoft, 0,997', async () => { const r = await run(a, { Data: [['A', 'B'], [3, 9], [2, 7], [4, 12], [5, 15], [6, 17]] }, { a: 'A', b: 'B' }); expect(r.out[0]![1] as number).toBeCloseTo(0.997054486, 6); expect(r.out[1]![1]).toBe('Kuat, searah'); });
test('berlawanan arah, pasangan yang kosong dilewati', async () => { const r = await run(a, { Data: [['A', 'B'], [1, 3], [2, 2], [3, null], [4, 0]] }, { a: 'A', b: 'B' }); expect(r.out[0]![1]).toBe(-1); expect(r.out[1]![1]).toBe('Kuat, berlawanan arah'); });
test('nilainya sama semua', async () => { const r = await run(a, { Data: [['A', 'B'], [1, 3], [1, 2]] }, { a: 'A', b: 'B' }); expect(r.out).toEqual([['Korelasi', '#DIV/0!'], ['Artinya', 'Tidak bisa dihitung']]); });
