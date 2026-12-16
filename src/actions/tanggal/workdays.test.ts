import { test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './workdays';

const Data = [['Mulai', 'Selesai'], [d('2026-08-14'), d('2026-08-18')], [d('2026-08-15'), d('2026-08-16')], [d('2026-08-14'), null]];
test('tanpa Sabtu dan Minggu', async () => { await both(a, { Data }, {}, [['Hari kerja'], [3], [0], ['']]); });
test('enam hari kerja, ditambah tanggal libur', async () => { await both(a, { Data }, { akhirPekan: '11', libur: ['2026-08-17'] }, [['Hari kerja'], [3], [1], ['']]); await both(a, { Data: Data.slice(0, 2) }, { libur: ['2026-08-18', '2026-08-17'] }, [['Hari kerja'], [1]]); });
test('tanggal terbalik jadi minus', async () => { await both(a, { Data: [['Mulai', 'Selesai'], [d('2026-08-18'), d('2026-08-14')]] }, {}, [['Hari kerja'], [-3]]); });
