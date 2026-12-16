import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './sumproduct';

test('jumlah kali harga', async () => { await both(a, { Data: [['Barang', 'Qty', 'Harga'], ['A', 2, 1000], ['B', 3, 500]] }, {}, [['Total Qty x Harga', 3500]]); });
test('teks dan kosong dianggap nol', async () => { await both(a, { Data: [['Barang', 'Qty', 'Harga'], ['A', 2, 1000], ['B', 'x', 500], ['C', 4, null]] }, {}, [['Total Qty x Harga', 2000]]); });
test('error di data ikut terlihat', async () => { await both(a, { Data: [['Barang', 'Qty', 'Harga'], ['A', 2, { f: '=NA()', v: '#N/A' }], ['B', 3, 500], ['C', 3, 500]] }, {}, [['Total Qty x Harga', '#N/A']]); });
