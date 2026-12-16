import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './count-distinct';

test('menghitung macam nilai', async () => { await both(a, { Data: [['Nama', 'Kota'], ['A', 'Bdg'], ['B', 'Jkt'], ['C', 'bdg']] }, {}, [['Macam Kota', 2]]); });
test('sel kosong tidak dihitung', async () => { await both(a, { Data: [['Nama', 'Kota'], ['A', 'Bdg'], ['B', null], ['C', 5], ['D', 5]] }, {}, [['Macam Kota', 2]]); });
test('kosong semua', async () => { await both(a, { Data: [['Nama', 'Kota'], ['A', null]] }, { kolom: 'Kota' }, [['Macam Kota', 0]]); });
