import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './text-to-number';

test('format Indonesia dengan Rp', async () => { await both(a, { Data: [['Barang', 'Harga'], ['A', 'Rp1.234.567,50'], ['B', 'Rp 2.000,00'], ['C', 500]] }, { kolom: 'Harga' }, [['Harga (angka)'], [1234567.5], [2000], [500]]); });
test('format Inggris, yang bukan angka dibiarkan', async () => { const r = await both(a, { Data: [['Barang', 'Harga'], ['A', '1,234.50'], ['B', 'habis'], ['C', null], ['D', '12,000,000']] }, { kolom: 'Harga' }, [['Harga (angka)'], [1234.5], ['habis'], [''], [12000000]]); expect(r.issues[0]!.text).toContain('1 sel bukan angka'); });
test('"1.234" ditanyakan dulu ke user', async () => { const s = { Data: [['Barang', 'Harga'], ['A', '1.234'], ['B', '5.000']] }; expect(errors(a, s, { kolom: 'Harga' })[0]).toContain('ribuan atau desimal'); await both(a, s, { kolom: 'Harga', gaya: 'id' }, [['Harga (angka)'], [1234], [5000]]); await both(a, s, { kolom: 'Harga', gaya: 'en' }, [['Harga (angka)'], [1.234], [5]]); });
