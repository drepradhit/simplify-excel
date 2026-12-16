import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './remove-tax';

test('memisahkan pajak', async () => { await both(a, { Data: [['Barang', 'Total'], ['A', 111000], ['B', 222]] }, { tarif: 11 }, [['Harga sebelum pajak', 'Pajak'], [100000, 11000], [200, 22]]); });
test('tarif nol dan sel kosong', async () => { await both(a, { Data: [['Barang', 'Total'], ['A', 100], ['B', null]] }, { tarif: 0 }, [['Harga sebelum pajak', 'Pajak'], [100, 0], [0, 0]]); });
test('tarif minus ditolak', async () => { expect(errors(a, { Data: [['Barang', 'Total'], ['A', 100]] }, { tarif: -5 })).toHaveLength(1); });
