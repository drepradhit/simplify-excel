import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './depreciation';

const Data = [['X'], [1]];
test('garis lurus, acuan SLN(30000;7500;10) dari dokumentasi Microsoft', async () => { const r = await run(a, { Data }, { harga: 30000, sisa: 7500, tahun: 10 }); expect(r.out[5]).toEqual([1, 2250, 27750]); expect(r.out[14]).toEqual([10, 2250, 7500]); });
test('metode lain, acuan SYD(30000;7500;10;1) dan DDB(2400;300;10;1)', async () => { expect((await run(a, { Data }, { harga: 30000, sisa: 7500, tahun: 10, metode: 'SYD' })).out[5]![1] as number).toBeCloseTo(4090.91, 2); expect((await run(a, { Data }, { harga: 2400, sisa: 300, tahun: 10, metode: 'DDB' })).out[5]![1]).toBe(480); expect((await run(a, { Data }, { harga: 1000000, sisa: 100000, tahun: 6, metode: 'DB' })).out[5]![1]).toBe(319000); });
test('nilai sisa tidak masuk akal ditolak', async () => { expect(errors(a, { Data }, { harga: 100, sisa: 200, tahun: 5 })).toHaveLength(1); expect(errors(a, { Data }, { harga: 100, sisa: 0, tahun: 5, metode: 'DB' })).toHaveLength(1); });
