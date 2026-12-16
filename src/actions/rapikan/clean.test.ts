import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './clean';

test('ganti baris dan tab dibuang', async () => { await both(a, { Data: [['Ket', 'X'], ['satu\ndua', 1], ['\ttiga', 2]] }, { kolom: 'Ket' }, [['Ket bersih'], ['satudua'], ['tiga']]); });
test('sel kosong tetap kosong', async () => { await both(a, { Data: [['Ket', 'X'], [null, 1], ['a', 2]] }, { kolom: 'Ket' }, [['Ket bersih'], [''], ['a']]); });
test('teks bersih tidak berubah', async () => { await both(a, { Data: [['Ket', 'X'], ['a b', 1]] }, { kolom: 'Ket' }, [['Ket bersih'], ['a b']]); });
