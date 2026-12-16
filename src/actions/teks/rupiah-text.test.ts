import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './rupiah-text';

test('titik sebagai pemisah ribuan', async () => { await both(a, { Data: [['Nama', 'Total'], ['A', 1250000], ['B', 500]] }, {}, [['Total (teks)'], ['Rp1.250.000'], ['Rp500']]); });
test('minus, desimal dibulatkan, kosong', async () => { await both(a, { Data: [['Nama', 'Total'], ['A', -1500.6], ['B', null], ['C', 0]] }, {}, [['Total (teks)'], ['Rp-1.501'], [''], ['Rp0']]); });
test('teks jadi error', async () => { await both(a, { Data: [['Nama', 'Total'], ['A', 'gratis'], ['B', 1], ['C', 2]] }, { kolom: 'Total' }, [['Total (teks)'], ['#VALUE!'], ['Rp1'], ['Rp2']]); });
