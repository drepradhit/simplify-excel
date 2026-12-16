import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './margin';

test('margin dan markup', async () => { await both(a, { Data: [['Barang', 'Modal', 'Harga jual'], ['A', 80, 100]] }, {}, [['Margin', 'Markup'], [0.2, 0.25]]); });
test('rugi jadi minus', async () => { await both(a, { Data: [['Barang', 'Modal', 'Harga jual'], ['A', 120, 100], ['B', 50, 100]] }, {}, [['Margin', 'Markup'], [-0.2, -0.1666666667], [0.5, 1]]); });
test('modal atau harga jual kosong', async () => { await both(a, { Data: [['Barang', 'Modal', 'Harga jual'], ['A', 0, 100], ['B', 50, null]] }, {}, [['Margin', 'Markup'], [1, ''], ['', -1]]); });
