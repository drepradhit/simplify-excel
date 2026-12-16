import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './saving-goal';

const Data = [['X'], [1]];
test('setoran balik ke target yang sama', async () => { const r = await run(a, { Data }, { target: 12682.503, bulan: 12, bunga: 12 }); expect(r.out[4]![1] as number).toBeCloseTo(1000, 2); });
test('saldo awal sudah cukup', async () => { expect((await run(a, { Data }, { target: 100, bulan: 12, awal: 200, bunga: 5 })).out[4]![1]).toBe(0); });
test('target minus ditolak', async () => { expect(errors(a, { Data }, { target: -1, bulan: 1, bunga: 1 })).toHaveLength(1); });
