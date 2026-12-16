import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './subtotal';

test('menjumlahkan semua baris kalau tidak ada yang tersembunyi', async () => { await both(a, { Data: [['Barang', 'Total'], ['A', 10], ['B', 5]] }, { kolom: 'Total' }, [['Total Total yang tampil', 15]]); });
test('mengabaikan teks', async () => { await both(a, { Data: [['Barang', 'Total'], ['A', 10], ['B', '5'], ['C', null]] }, { kolom: 'Total' }, [['Total Total yang tampil', 10]]); });
test('kolom tanpa angka', async () => { await both(a, { Data: [['Barang', 'Total'], ['A', 'x']] }, { kolom: 'Total' }, [['Total Total yang tampil', 0]]); });
