import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './random';

const Data = [['No', 'X'], ...Array.from({ length: 20 }, (_, k) => [k + 1, 'a'])];
test('hasilnya tetap untuk nomor kocokan yang sama', async () => { const x = await run(a, { Data }, { n: 5 }), y = await run(a, { Data }, { n: 5 }), z = await run(a, { Data }, { n: 5, kocok: 2 }); expect(x.out).toEqual(y.out); expect(x.out).not.toEqual(z.out); expect(new Set(x.out.map((r) => r[0])).size).toBe(6); });
test('minta lebih banyak dari yang ada, baris kosong tidak ikut', async () => { const r = await run(a, { Data: [['No', 'X'], [1, 'a'], [null, null], [2, 'b']] }, { n: 10 }); expect(r.out).toHaveLength(3); });
test('jumlah nol ditolak', async () => { expect(errors(a, { Data }, { n: 0 })).toHaveLength(1); });
