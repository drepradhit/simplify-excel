import { test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './date-part';

const Data = [['No', 'Tgl'], [1, d('2026-03-05')], [2, null]];
test('tahun', async () => { await both(a, { Data }, {}, [['Tahun'], [2026], ['']]); });
test('bulan dan hari', async () => { await both(a, { Data }, { bagian: 'MONTH' }, [['Bulan'], [3], ['']]); await both(a, { Data }, { bagian: 'DAY' }, [['Hari'], [5], ['']]); });
test('teks yang bukan tanggal jadi error', async () => { await both(a, { Data: [['No', 'Tgl'], [1, 'besok'], [2, d('2026-01-01')]] }, { tanggal: 'Tgl' }, [['Tahun'], ['#VALUE!'], [2026]]); });
