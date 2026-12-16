import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './top-n';

const Data = [['Nama', 'Total', 'Kota'], ['A', 5, 'Bdg'], ['B', 9, null], ['C', 9, 'Jkt'], ['D', 'x', 'Sby'], ['E', 1, 'Solo']];
test('teratas, nilai seri tidak tertukar, kosong tetap kosong', async () => { await both(a, { Data }, { n: 3 }, [['Peringkat', 'Nama', 'Total', 'Kota'], [1, 'B', 9, ''], [2, 'C', 9, 'Jkt'], [3, 'A', 5, 'Bdg']]); });
test('terbawah', async () => { await both(a, { Data }, { n: 2, arah: 'SMALL' }, [['Peringkat', 'Nama', 'Total', 'Kota'], [1, 'E', 1, 'Solo'], [2, 'A', 5, 'Bdg']]); });
test('minta lebih banyak dari yang ada', async () => { const r = await run(a, { Data }, { n: 10 }); expect(r.out).toHaveLength(5); expect(r.issues.at(-1)!.text).toContain('Cuma ada 4 baris'); });
