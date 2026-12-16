import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './pad-zero';

test('angka jadi teks dengan nol di depan', async () => { await both(a, { Data: [['Kode', 'X'], [7, 1], [123, 2]] }, {}, [['Kode 5 digit'], ['00007'], ['00123']]); });
test('sudah lebih panjang, kosong, dan teks berhuruf', async () => { await both(a, { Data: [['Kode', 'X'], [1234567, 1], [null, 2], ['A12', 3]] }, {}, [['Kode 5 digit'], ['1234567'], [''], ['A12']]); });
test('teks angka tetap dilengkapi', async () => { await both(a, { Data: [['Kode', 'X'], ['42', 1]] }, { kolom: 'Kode', n: 4 }, [['Kode 4 digit'], ['0042']]); });
