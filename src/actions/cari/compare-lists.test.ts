import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './compare-lists';

test('data yang cuma ada di satu daftar', async () => { await both(a, { Jan: [['Nama', 'X'], ['Ani', 1], ['Budi', 1], ['Cici', 1]], Feb: [['Nama', 'X'], ['budi', 1], ['Dodi', 1], ['Ani', 1]] }, { kolom: 'Nama', lain: 'Nama' }, [['Data', 'Jumlah di Jan', 'Jumlah di Feb', 'Keterangan'], ['Cici', 1, 0, 'Hanya di Jan'], ['Dodi', 0, 1, 'Hanya di Feb']]); });
test('data kembar dihitung jumlahnya, kosong dilewati', async () => { await both(a, { Jan: [['Nama', 'X'], ['Ani', 1], ['Ani', 1], [null, 1]], Feb: [['Nama', 'X'], ['Budi', 1]] }, { kolom: 'Nama', lain: 'Nama' }, [['Data', 'Jumlah di Jan', 'Jumlah di Feb', 'Keterangan'], ['Ani', 2, 0, 'Hanya di Jan'], ['Budi', 0, 1, 'Hanya di Feb']]); });
test('dua daftar sama', async () => { const r = await run(a, { Jan: [['Nama', 'X'], ['Ani', 1]], Feb: [['Nama', 'X'], ['Ani', 1]] }, { kolom: 'Nama', lain: 'Nama' }); expect(r.out[1]).toEqual(['Tidak ada yang beda', '', '', '']); });
