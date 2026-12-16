import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './percent-change';

const Data = [['Nama', 'Bulan lalu', 'Sekarang'], ['A', 100, 150], ['B', 200, 100], ['C', 0, 5], ['D', null, 5]];
test('naik dan turun, nilai lama nol dikosongkan', async () => { await both(a, { Data }, {}, [['Perubahan'], [0.5], [-0.5], [''], ['']]); });
test('dari minus', async () => { await both(a, { Data: [['L', 'B'], [-50, 50]] }, { lama: 'L', baru: 'B' }, [['Perubahan'], [-2]]); });
test('teks jadi error', async () => { await both(a, { Data: [['L', 'B'], [10, 'x'], [10, 20], [10, 5]] }, { lama: 'L', baru: 'B' }, [['Perubahan'], ['#VALUE!'], [1], [-0.5]]); });
