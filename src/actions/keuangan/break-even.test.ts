import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './break-even';

const Data = [['X'], [1]];
test('dibulatkan ke atas', async () => { const r = await run(a, { Data }, { tetap: 1000000, harga: 15000, variabel: 8000 }); expect(r.out[3]![1]).toBe(143); expect(r.out[4]![1]).toBe(2145000); });
test('biaya tetap nol', async () => { expect((await run(a, { Data }, { tetap: 0, harga: 10, variabel: 5 })).out[3]![1]).toBe(0); });
test('harga di bawah biaya ditolak', async () => { expect(errors(a, { Data }, { tetap: 1, harga: 5, variabel: 5 })).toHaveLength(1); });
