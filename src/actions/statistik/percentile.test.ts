import { expect, test } from 'vitest';
import { both, errors, run } from '../../../tests/harness';
import a from './percentile';

test('persentil dan kuartil, acuan PERCENTILE.INC(1..4;0,3) dari dokumentasi Microsoft', async () => { await both(a, { Data: [['N', 'Nilai'], ['a', 1], ['b', 2], ['c', 3], ['d', 4]] }, { p: 30 }, [['Persentil 30', 1.9], ['Kuartil 1', 1.75], ['Kuartil 2', 2.5], ['Kuartil 3', 3.25]]); });
test('teks dilewati', async () => { expect((await run(a, { Data: [['N', 'Nilai'], ['a', 1], ['b', 'x'], ['c', 3]] }, { kolom: 'Nilai', p: 50 })).out[0]![1]).toBe(2); });
test('di atas 100 ditolak', async () => { expect(errors(a, { Data: [['N', 'Nilai'], ['a', 1]] }, { p: 101 })).toHaveLength(1); });
