import { expect, test } from 'vitest';
import { run } from '../../../tests/harness';
import a from './compare-groups';

const Data = [['A', 'B'], [3, 6], [4, 19], [5, 3], [8, 2], [9, 14], [1, 4], [2, 5], [4, 17], [5, 1]];
test('berpasangan, acuan T.TEST dari dokumentasi Microsoft, 0,196016', async () => { const r = await run(a, { Data }, { a: 'A', b: 'B', jenis: '1' }); expect(r.out[2]![1] as number).toBeCloseTo(0.196016, 5); expect(r.out[4]![1]).toBe('Belum terbukti berbeda'); });
test('beda nyata, acuan F.TEST dari dokumentasi Microsoft, 0,64831785', async () => { const r = await run(a, { Data: [['A', 'B'], [1, 101], [2, 102], [3, 99], [2, 100]] }, { a: 'A', b: 'B' }); expect(r.out[4]![1]).toBe('Rata-ratanya berbeda nyata'); expect((await run(a, { Data: [['A', 'B'], [6, 20], [7, 28], [9, 31], [15, 38], [21, 40]] }, { a: 'A', b: 'B' })).out[3]![1] as number).toBeCloseTo(0.64831785, 6); });
test('data terlalu sedikit', async () => { const r = await run(a, { Data: [['A', 'B'], [1, 2]] }, { a: 'A', b: 'B' }); expect(r.out[4]![1]).toBe('Tidak bisa dihitung'); });
