import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './rank-group';

const Data = [['Nama', 'Kelas', 'Nilai'], ['A', 'X1', 80], ['B', 'X2', 60], ['C', 'x1', 90], ['D', 'X2', 60], ['E', 'X1', null]];
test('peringkat dihitung ulang di tiap kelompok', async () => { await both(a, { Data }, {}, [['Peringkat per Kelas'], [2], [1], [1], [1], ['']]); });
test('tanpa kelompok dikosongkan', async () => { await both(a, { Data: [['Nama', 'Kelas', 'Nilai'], ['A', null, 80], ['B', 'X', 60]] }, {}, [['Peringkat per Kelas'], [''], [1]]); });
test('satu anggota selalu nomor satu', async () => { await both(a, { Data: [['Nama', 'Kelas', 'Nilai'], ['A', 'X', 10], ['B', 'Y', 1]] }, {}, [['Peringkat per Kelas'], [1], [1]]); });
