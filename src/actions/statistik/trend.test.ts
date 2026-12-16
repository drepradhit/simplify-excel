import { expect, test } from 'vitest';
import { run } from '../../../tests/harness';
import a from './trend';

test('acuan FORECAST.LINEAR dari dokumentasi Microsoft, 10,607', async () => { const r = await run(a, { Data: [['Y', 'X'], [6, 20], [7, 28], [9, 31], [15, 38], [21, 40]] }, { y: 'Y', x: 'X', n: 30 }); expect(r.out[4]![1] as number).toBeCloseTo(10.607253, 5); });
test('garis lurus sempurna', async () => { expect((await run(a, { Data: [['Y', 'X'], [3, 1], [5, 2], [7, 3]] }, { y: 'Y', x: 'X', n: 10 })).out.map((r) => r[1])).toEqual([2, 1, 1, 10, 21]); });
test('nilai X sama semua', async () => { expect((await run(a, { Data: [['Y', 'X'], [3, 1], [5, 1]] }, { y: 'Y', x: 'X', n: 10 })).out[0]![1]).toBe('#DIV/0!'); });
