import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './round';

const Data = [['Barang', 'Harga'], ['A', 1234.567], ['B', -2.5], ['C', 1.005], ['D', null]];
test('pembulatan biasa menjauhi nol di angka lima', async () => { await both(a, { Data }, { digit: 0 }, [['Harga dibulatkan'], [1235], [-3], [1], ['']]); await both(a, { Data }, { digit: 2 }, [['Harga dibulatkan'], [1234.57], [-2.5], [1.01], ['']]); });
test('ke atas dan ke bawah, juga ke ribuan', async () => { await both(a, { Data }, { cara: 'ROUNDUP', digit: 1 }, [['Harga dibulatkan'], [1234.6], [-2.5], [1.1], ['']]); await both(a, { Data }, { cara: 'ROUNDDOWN', digit: -3 }, [['Harga dibulatkan'], [1000], [0], [0], ['']]); });
test('digit pecahan ditolak', async () => { expect(errors(a, { Data }, { digit: 1.5 })).toEqual(['Angka di belakang koma harus angka bulat.']); });
