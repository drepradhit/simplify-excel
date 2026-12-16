import { test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './date-name';

const Data = [['No', 'Tgl'], [1, d('2026-08-17')], [2, d('2026-12-20')], [3, null]];
test('nama hari', async () => { await both(a, { Data }, {}, [['Hari'], ['Senin'], ['Minggu'], ['']]); });
test('nama bulan', async () => { await both(a, { Data }, { apa: 'bulan' }, [['Bulan'], ['Agustus'], ['Desember'], ['']]); });
test('tanggal berjam tetap benar', async () => { await both(a, { Data: [['No', 'Tgl'], [1, { v: 46251.99, fmt: 'dd/mm/yyyy hh:mm' }]] }, {}, [['Hari'], ['Senin']]); });
