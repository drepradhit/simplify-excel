import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './stdev';

const Data = [['N', 'Nilai'], ...[1345, 1301, 1368, 1322, 1310, 1370, 1318, 1350, 1303, 1299].map((v) => ['x', v])];
test('sampel, acuan STDEV.S dan VAR.S dari dokumentasi Microsoft', async () => { const r = await run(a, { Data }, {}); expect(r.out[0]![1] as number).toBeCloseTo(27.46391572, 6); expect(r.out[1]![1] as number).toBeCloseTo(754.2667, 3); });
test('populasi, acuan STDEV.P dan VAR.P dari dokumentasi Microsoft', async () => { const r = await run(a, { Data }, { jenis: 'P' }); expect(r.out[0]![1] as number).toBeCloseTo(26.05455814, 6); expect(r.out[1]![1] as number).toBeCloseTo(678.84, 2); });
test('satu data tidak bisa dihitung sebagai sampel', async () => { await both(a, { Data: [['N', 'Nilai'], ['a', 5]] }, {}, [['Simpangan baku', '#DIV/0!'], ['Variansi', '#DIV/0!']]); });
