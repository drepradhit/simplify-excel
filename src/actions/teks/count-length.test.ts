import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './count-length';

const Data = [['Judul', 'X'], ['satu dua  tiga ', 1], ['abc', 2], [null, 3]];
test('jumlah huruf termasuk spasi', async () => { await both(a, { Data }, { kolom: 'Judul' }, [['Jumlah huruf Judul'], [15], [3], [0]]); });
test('jumlah kata tidak terpengaruh spasi ganda', async () => { await both(a, { Data }, { kolom: 'Judul', apa: 'kata' }, [['Jumlah kata Judul'], [3], [1], [0]]); });
test('isi cuma spasi bukan kata', async () => { await both(a, { Data: [['Judul', 'X'], ['   ', 1], ['a', 2]] }, { kolom: 'Judul', apa: 'kata' }, [['Jumlah kata Judul'], [0], [1]]); });
