import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './schedule';

const Data = [['X'], [1]];
test('sisa pinjaman habis di bulan terakhir, total cicilan konsisten', async () => { const r = await run(a, { Data }, { pokok: 12000000, bunga: 12, bulan: 12 }), rows = r.out.slice(5) as number[][]; expect(rows).toHaveLength(12); expect(rows[11]![4]).toBeCloseTo(0, 4); expect(rows[0]![1]).toBeCloseTo(1066185.46, 1); expect(rows[0]![3]).toBeCloseTo(120000, 4); expect(rows.reduce((s, x) => s + x[2]!, 0)).toBeCloseTo(12000000, 2); });
test('bunga nol', async () => { const r = await run(a, { Data }, { pokok: 300, bunga: 0, bulan: 3 }); expect(r.out.slice(5)).toEqual([[1, 100, 100, 0, 200], [2, 100, 100, 0, 100], [3, 100, 100, 0, 0]]); });
test('lebih dari 600 bulan ditolak', async () => { expect(errors(a, { Data }, { pokok: 1, bunga: 1, bulan: 601 })).toHaveLength(1); });
