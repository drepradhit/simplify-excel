import { test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './week-quarter';

const Data = [['No', 'Tgl'], [1, d('2026-01-01')], [2, d('2027-01-01')], [3, d('2026-09-30')], [4, null]];
test('nomor minggu ISO di pergantian tahun', async () => { await both(a, { Data }, {}, [['Minggu ke'], [1], [53], [40], ['']]); });
test('kuartal', async () => { await both(a, { Data }, { apa: 'kuartal' }, [['Kuartal'], [1], [1], [3], ['']]); });
test('teks jadi error', async () => { await both(a, { Data: [['No', 'Tgl'], [1, 'x'], [2, d('2026-04-01')]] }, { apa: 'kuartal' }, [['Kuartal'], ['#VALUE!'], [2]]); });
