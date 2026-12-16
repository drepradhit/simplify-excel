import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './filter';
const Data = [['Nama', 'Kota', 'Nilai'], ['Budi', 'Bandung', 80], ['Sari', 'Cimahi', 70], ['Tono', 'bandung', 90], ['Ani', 'Bandung', null]];
test('menyaring dengan dua syarat', async () => { await both(a, { Data }, { syarat: [{ c: 'Kota', op: '=', v: 'Bandung' }, { c: 'Nilai', op: '>=', v: '85' }] }, [['Nama', 'Kota', 'Nilai'], ['Tono', 'bandung', 90]]); });
test('sel kosong tetap kosong, teks tidak dianggap lebih besar dari angka', async () => { await both(a, { Data: [...Data, ['Edi', 'Garut', 'sakit']] }, { syarat: [{ c: 'Nilai', op: '>', v: '75' }] }, [['Nama', 'Kota', 'Nilai'], ['Budi', 'Bandung', 80], ['Tono', 'bandung', 90]]); await both(a, { Data }, { syarat: [{ c: 'Nilai', op: 'empty' }] }, [['Nama', 'Kota', 'Nilai'], ['Ani', 'Bandung', '']]); });
test('tidak ada yang cocok', async () => { const i = { syarat: [{ c: 'Kota', op: 'contains', v: 'solo' }] }; expect((await run(a, { Data }, i)).out).toEqual([['Nama', 'Kota', 'Nilai']]); expect((await run(a, { Data }, i, { excel: 'new' })).out[1]![0]).toBe('Tidak ada yang cocok'); });
