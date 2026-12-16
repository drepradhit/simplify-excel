import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './count-by-group';

test('jumlah baris tiap kelompok', async () => { await both(a, { Data: [['Nama', 'Kota'], ['A', 'Bdg'], ['B', 'Jkt'], ['C', 'Bdg']] }, {}, [['Kota', 'Jumlah data'], ['Bdg', 2], ['Jkt', 1], ['Total', 3]]); });
test('kelompok berupa angka', async () => { await both(a, { Data: [['Nama', 'Kelas'], ['A', 10], ['B', 11], ['C', 10]] }, {}, [['Kelas', 'Jumlah data'], [10, 2], [11, 1], ['Total', 3]]); });
test('kolom kosong semua', async () => { await both(a, { Data: [['Nama', 'Kota'], ['A', null], ['B', null]] }, { kelompok: 'Kota' }, [['Kota', 'Jumlah data'], ['Total', 0]]); });
