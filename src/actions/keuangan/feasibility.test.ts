import { expect, test } from 'vitest';
import { d, errors, run } from '../../../tests/harness';
import a from './feasibility';

const Data = [['Tgl', 'Arus kas'], [d('2008-01-01'), -10000], [d('2008-03-01'), 2750], [d('2008-10-30'), 4250], [d('2009-02-15'), 3250], [d('2009-04-01'), 2750]];
test('acuan XIRR dari dokumentasi Microsoft, 37,34%', async () => { const r = await run(a, { Data }, { bunga: 9, tanggal: 'Tgl' }); expect(r.out[3]![1] as number).toBeCloseTo(0.373362535, 5); expect(r.out[4]![1]).toBe('Layak'); });
test('acuan IRR dari dokumentasi Microsoft, -2,1%', async () => { const r = await run(a, { Data: [['Th', 'Arus kas'], ['0', -70000], ['1', 12000], ['2', 15000], ['3', 18000], ['4', 21000]] }, { arus: 'Arus kas', bunga: 5 }); expect(r.out[2]![1] as number).toBeCloseTo(-0.021244848, 6); expect(r.out[3]![1]).toBe('Tidak layak'); });
test('tanpa modal ditolak', async () => { expect(errors(a, { Data: [['Th', 'Arus kas'], ['0', 100], ['1', 100]] }, { arus: 'Arus kas' })[0]).toContain('angka minus'); });
