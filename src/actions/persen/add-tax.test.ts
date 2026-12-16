import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './add-tax';

test('pajak dan harga setelah pajak', async () => { await both(a, { Data: [['Barang', 'Harga'], ['A', 100000], ['B', 2500]] }, { tarif: 11 }, [['Pajak 11%', 'Harga + pajak'], [11000, 111000], [275, 2775]]); });
test('sel kosong jadi nol, tarif pecahan', async () => { await both(a, { Data: [['Barang', 'Harga'], ['A', 1000], ['B', null]] }, { tarif: 2.5 }, [['Pajak 2.5%', 'Harga + pajak'], [25, 1025], [0, 0]]); });
test('teks jadi error', async () => { await both(a, { Data: [['Barang', 'Harga'], ['A', 'x'], ['B', 100], ['C', 100]] }, { tarif: 10 }, [['Pajak 10%', 'Harga + pajak'], ['#VALUE!', '#VALUE!'], [10, 110], [10, 110]]); });
