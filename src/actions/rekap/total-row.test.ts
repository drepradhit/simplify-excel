import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './total-row';

const Data = [['Nama', 'Qty', 'Total'], ['A', 1, 10], ['B', 2, 20]];
test('total tepat di bawah tabel', async () => { const r = await run(a, { Data }, { kolom: ['Qty', 'Total'] }); expect(r.out).toEqual([['Total', 3, 30]]); expect(r.plan.marks[0]!.r1).toBe(3); expect(r.plan.formulas[0]).toBe('=SUM(B2:B3)'); });
test('angka berupa teks tidak ikut', async () => { expect((await run(a, { Data: [...Data, ['C', '5', 5]] }, { kolom: ['Qty'] })).out).toEqual([['Total', 3, '']]); });
test('sudah ada total, atau baris di bawahnya terisi', async () => { expect(errors(a, { Data: [...Data, ['Total', 3, 30]] }, { kolom: ['Qty'] })[0]).toContain('sudah punya baris total'); });
