import { test } from 'vitest';
import { both, t } from '../../../tests/harness';
import a from './time-decimal';

test('jam jadi angka', async () => { await both(a, { Data: [['No', 'Lama'], [1, t('07:30')], [2, { v: 1.25, fmt: '[h]:mm' }]] }, {}, [['Lama (angka)'], [7.5], [30]]); });
test('kosong dilewati', async () => { await both(a, { Data: [['No', 'Lama'], [1, null], [2, t('06:00')]] }, {}, [['Lama (angka)'], [''], [6]]); });
test('teks jadi error', async () => { await both(a, { Data: [['No', 'Lama'], [1, 'x'], [2, t('06:00')]] }, {}, [['Lama (angka)'], ['#VALUE!'], [6]]); });
