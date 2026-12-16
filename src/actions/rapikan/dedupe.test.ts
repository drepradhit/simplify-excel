import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './dedupe';

const Data = [['Nama', 'Kota', 'Total'], ['Ani', 'Bdg', 1], ['ani', 'Bdg', 2], ['Budi', 'Jkt', 3], ['Ani', 'Bdg', 1]];
test('baris yang sama persis dibuang', async () => { await both(a, { Data }, {}, [['Nama', 'Kota', 'Total'], ['Ani', 'Bdg', 1], ['ani', 'Bdg', 2], ['Budi', 'Jkt', 3]]); });
test('ditentukan satu kolom, sisakan yang terakhir, baris kosong dibuang', async () => { await both(a, { Data: [...Data.slice(0, 4), [null, null, null], ['Budi', 'Sby', 9]] }, { kolom: ['Nama'], sisa: 'last' }, [['Nama', 'Kota', 'Total'], ['ani', 'Bdg', 2], ['Budi', 'Sby', 9]]); });
test('angka 1 dan teks "1" bukan duplikat', async () => { await both(a, { Data: [['Kode', 'X'], [1, 'a'], ['1', 'a']] }, {}, [['Kode', 'X'], [1, 'a'], ['1', 'a']]); });
