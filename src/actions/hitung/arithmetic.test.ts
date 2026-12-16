import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './arithmetic';

const Data = [['Barang', 'Jumlah', 'Harga'], ['A', 3, 1500], ['B', 0, 2000], ['C', null, 500]];
test('mengalikan jumlah dan harga, kolomnya ketebak sendiri', async () => { await both(a, { Data }, {}, [['Jumlah x Harga'], [4500], [0], [0]]); });
test('pembagian dengan nol atau kosong dikosongkan', async () => { await both(a, { Data }, { a: 'Harga', op: '/', b: 'Jumlah' }, [['Harga / Jumlah'], [500], [''], ['']]); });
test('teks yang bukan angka jadi error', async () => { await both(a, { Data: [['Jumlah', 'Harga'], [2, 'gratis'], [2, 5], [1, 4]] }, { op: '-' }, [['Jumlah - Harga'], ['#VALUE!'], [-3], [-3]]); });
