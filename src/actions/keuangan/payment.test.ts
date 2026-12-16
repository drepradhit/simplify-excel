import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './payment';

const Data = [['X'], [1]];
test('cicilan anuitas, acuan PMT(8%/12;10;10000) dari dokumentasi Microsoft', async () => { const r = await run(a, { Data }, { pokok: 10000, bunga: 8, bulan: 10 }); expect(r.out[3]![1] as number).toBeCloseTo(1037.03, 2); expect(r.out[5]![1] as number).toBeCloseTo(370.32, 2); });
test('bunga nol berarti dibagi rata', async () => { expect((await run(a, { Data }, { pokok: 1200, bunga: 0, bulan: 12 })).out[3]![1]).toBe(100); });
test('jumlah bulan nol ditolak', async () => { expect(errors(a, { Data }, { pokok: 1, bunga: 1, bulan: 0 })).toHaveLength(1); });
