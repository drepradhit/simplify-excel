import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './lookup-two';

const Harga = [['Barang', 'Ukuran', 'Harga'], ['Kaos', 'S', 50], ['Kaos', 'L', 60], ['Topi', 'S', 30]];
const i = { a: 'Barang', b: 'Ukuran', a2: 'Barang', b2: 'Ukuran', ambil: 'Harga' };
test('dua kunci harus cocok sekaligus', async () => { await both(a, { Data: [['Barang', 'Ukuran'], ['Kaos', 'L'], ['Topi', 'S'], ['Topi', 'L']], Harga }, i, [['Harga'], [60], [30], ['Tidak ditemukan']]); });
test('besar kecil huruf diabaikan', async () => { await both(a, { Data: [['Barang', 'Ukuran'], ['KAOS', 's'], ['kaos', 'l']], Harga }, i, [['Harga'], [50], [60]]); });
test('tidak ada yang cocok', async () => { const r = await both(a, { Data: [['Barang', 'Ukuran'], ['Tas', null]], Harga }, { ...i, kosong: '' }, [['Harga'], ['']]); expect(r.summary).toContain('1 baris'); });
