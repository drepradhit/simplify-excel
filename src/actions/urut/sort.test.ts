import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './sort';

const Data = [['Nama', 'Kota', 'Nilai'], ['Budi', 'Jkt', 70], ['Ani', 'Bdg', 90], ['Cici', 'Bdg', 70], ['Dodi', 'Bdg', null]];
test('satu kolom, yang seri tetap menurut urutan asal', async () => { await both(a, { Data }, { k1: 'Nilai', d1: 'desc' }, [['Nama', 'Kota', 'Nilai'], ['Ani', 'Bdg', 90], ['Budi', 'Jkt', 70], ['Cici', 'Bdg', 70], ['Dodi', 'Bdg', '']]); });
test('dua kolom, sel kosong selalu di bawah', async () => { await both(a, { Data }, { k1: 'Kota', k2: 'Nama', d2: 'desc' }, [['Nama', 'Kota', 'Nilai'], ['Dodi', 'Bdg', ''], ['Cici', 'Bdg', 70], ['Ani', 'Bdg', 90], ['Budi', 'Jkt', 70]]); });
test('angka sebelum teks, tabel satu baris', async () => { expect((await run(a, { Data: [['K', 'X'], ['b', 1], [10, 2], [9, 3], ['A', 4], [null, 5]] }, { k1: 'K' })).out.map((r) => r[0])).toEqual(['K', 9, 10, 'A', 'b', '']); await both(a, { Data: [['K', 'X'], ['b', 1]] }, { k1: 'K' }, [['K', 'X'], ['b', 1]]); });
