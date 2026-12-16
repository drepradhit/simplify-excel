import { expect, test } from 'vitest';
import { both, errors, run } from '../../../tests/harness';
import a from './histogram';

test('lebar ditentukan user, batas atas tidak ikut', async () => { await both(a, { Data: [['N', 'Nilai'], ['a', 10], ['b', 19], ['c', 20], ['d', 45]] }, { lebar: 20 }, [['Dari', 'Sampai kurang dari', 'Jumlah data', 'Persen'], [0, 20, 2, 0.5], [20, 40, 1, 0.25], [40, 60, 1, 0.25], ['Total', '', 4, '']]); });
test('lebar otomatis memuat semua data', async () => { const r = await run(a, { Data: [['N', 'Nilai'], ...[3, 8, 15, 22, 37, 41, 58, 73, 99].map((v) => ['x', v])] }, {}); expect(r.out.at(-1)![2]).toBe(9); expect(r.out.length).toBeLessThan(15); });
test('terlalu sempit ditolak', async () => { expect(errors(a, { Data: [['N', 'Nilai'], ['a', 0], ['b', 1e6]] }, { lebar: 1 })).toHaveLength(1); });
