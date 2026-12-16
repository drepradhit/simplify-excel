import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './mod';

test('sisa bagi', async () => { await both(a, { Data: [['X', 'Angka'], ['a', 7], ['b', 8]] }, { kolom: 'Angka', n: 2 }, [['Sisa Angka : 2'], [1], [0]]); });
test('minus dan kosong', async () => { await both(a, { Data: [['X', 'Angka'], ['a', -7], ['b', null], ['c', 5.5]] }, { kolom: 'Angka', n: 3 }, [['Sisa Angka : 3'], [2], [''], [2.5]]); });
test('pembagi nol ditolak', async () => { expect(errors(a, { Data: [['X', 'Angka'], ['a', 7]] }, { kolom: 'Angka', n: 0 })).toEqual(['Pembagi tidak boleh 0.']); });
