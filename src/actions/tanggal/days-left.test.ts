import { test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './days-left';

const now = new Date(), day = (n: number) => d(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + n)).toISOString().slice(0, 10));
test('sisa hari', async () => { await both(a, { Data: [['No', 'Batas'], [1, day(10)], [2, day(0)]] }, {}, [['Sisa hari'], [10], [0]]); });
test('yang sudah lewat jadi minus', async () => { await both(a, { Data: [['No', 'Batas'], [1, day(-3)]] }, {}, [['Sisa hari'], [-3]]); });
test('sel kosong dilewati', async () => { await both(a, { Data: [['No', 'Batas'], [1, null], [2, day(1)]] }, {}, [['Sisa hari'], [''], [1]]); });
