import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './average-by-group';

test('rata-rata tiap kelompok', async () => { await both(a, { Data: [['Kelas', 'Nilai'], ['A', 80], ['B', 60], ['A', 90]] }, {}, [['Kelas', 'Rata-rata Nilai'], ['A', 85], ['B', 60]]); });
test('nilai kosong tidak dihitung nol', async () => { await both(a, { Data: [['Kelas', 'Nilai'], ['A', 80], ['A', null], ['B', 60]] }, {}, [['Kelas', 'Rata-rata Nilai'], ['A', 80], ['B', 60]]); });
test('kelompok tanpa angka dikosongkan', async () => { await both(a, { Data: [['Kelas', 'Nilai'], ['A', 80], ['A', 70], ['B', 'izin']] }, {}, [['Kelas', 'Rata-rata Nilai'], ['A', 75], ['B', '']]); });
