import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './future-value';

const Data = [['X'], [1]];
test('acuan FV(12%/12;12;-1000) dari dokumentasi Microsoft', async () => { const r = await run(a, { Data }, { setor: 1000, bunga: 12, bulan: 12 }); expect(r.out[4]![1] as number).toBeCloseTo(12682.5, 2); });
test('saldo awal tanpa setoran', async () => { expect((await run(a, { Data }, { awal: 1000, setor: 0, bunga: 12, bulan: 1 })).out[4]![1]).toBe(1010); });
test('bunga minus ditolak', async () => { expect(errors(a, { Data }, { setor: 1, bunga: -1, bulan: 1 })).toHaveLength(1); });
