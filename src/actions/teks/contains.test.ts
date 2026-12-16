import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './contains';

const Data = [['Ket', 'X'], ['Sudah LUNAS', 1], ['belum', 2], [null, 3], ['diskon 50%*', 4]];
test('besar kecil huruf diabaikan', async () => { const r = await both(a, { Data }, { kolom: 'Ket', kata: 'lunas' }, [['Ada "lunas"'], ['Ya'], ['Tidak'], ['Tidak'], ['Tidak']]); expect(r.summary).toContain('1 baris'); });
test('tanda bintang dan tanya dibaca apa adanya', async () => { await both(a, { Data }, { kolom: 'Ket', kata: '*' }, [['Ada "*"'], ['Tidak'], ['Tidak'], ['Tidak'], ['Ya']]); });
test('mencari angka di dalam angka', async () => { await both(a, { Data: [['Ket', 'X'], [1205, 1]] }, { kolom: 'Ket', kata: '20' }, [['Ada "20"'], ['Ya']]); });
