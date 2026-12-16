import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './sum';

test('menjumlahkan kolom angka', async () => { await both(a, { Data: [['Barang', 'Total'], ['A', 10], ['B', 20.5]] }, { kolom: 'Total' }, [['Total Total', 30.5]]); });
test('angka berupa teks dan sel kosong tidak ikut, dan user diberi tahu', async () => { const r = await both(a, { Data: [['Barang', 'Total'], ['A', 10], ['B', '20'], ['C', null], ['D', 5]] }, { kolom: 'Total' }, [['Total Total', 15]]); expect(r.issues[0]!.text).toContain('1 sel di kolom Total tersimpan sebagai teks'); });
test('error di data ikut terlihat', async () => { await both(a, { Data: [['Barang', 'Total'], ['A', 10], ['B', { f: '=1/0', v: '#DIV/0!' }]] }, { kolom: 'Total' }, [['Total Total', '#DIV/0!']]); });
