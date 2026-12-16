import { test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './date-add';

const Data = [['No', 'Tgl'], [1, d('2026-01-31')], [2, null]];
test('tambah hari dan kurang hari', async () => { await both(a, { Data }, {}, [['Tgl + 30 hari'], [46083], ['']]); await both(a, { Data }, { n: -31 }, [['Tgl + -31 hari'], [46022], ['']]); });
test('tambah bulan berhenti di akhir bulan', async () => { await both(a, { Data }, { n: 1, satuan: 'M' }, [['Tgl + 1 bulan'], [46081], ['']]); });
test('tambah hari kerja melewati akhir pekan', async () => { await both(a, { Data }, { n: 5, satuan: 'W' }, [['Tgl + 5 hari kerja'], [46059], ['']]); });
