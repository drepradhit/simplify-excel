import { test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './month-end';

test('akhir bulan termasuk tahun kabisat', async () => { await both(a, { Data: [['No', 'Tgl'], [1, d('2028-02-01')], [2, d('2026-02-28')]] }, {}, [['Akhir bulan'], [46812], [46081]]); });
test('sel kosong dilewati', async () => { await both(a, { Data: [['No', 'Tgl'], [1, null], [2, d('2026-12-31')]] }, {}, [['Akhir bulan'], [''], [46387]]); });
test('teks jadi error', async () => { await both(a, { Data: [['No', 'Tgl'], [1, 'x'], [2, d('2026-01-01')]] }, {}, [['Akhir bulan'], ['#VALUE!'], [46053]]); });
