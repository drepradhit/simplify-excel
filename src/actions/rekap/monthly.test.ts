import { expect, test } from 'vitest';
import { both, d, run } from '../../../tests/harness';
import a from './monthly';

const Data = [['Tgl', 'Total'], [d('2025-12-31'), 1], [d('2026-02-01'), 10], [{ v: 46081.9, fmt: 'dd/mm/yyyy hh:mm' }, 20]];
test('bulan tanpa data tetap ada', async () => { await both(a, { Data }, {}, [['Bulan', 'Total Total', 'Jumlah data'], [45992, 1, 1], [46023, 0, 0], [46054, 30, 2], ['Total', 31, 3]]); });
test('tanggal kosong dan nilai teks tidak ikut', async () => { await both(a, { Data: [['Tgl', 'Total'], [d('2026-01-05'), 5], [null, 100], [d('2026-01-06'), 'x'], [d('2026-01-07'), 2]] }, { nilai: 'Total' }, [['Bulan', 'Total Total', 'Jumlah data'], [46023, 7, 3], ['Total', 7, 3]]); });
test('tidak ada tanggal sama sekali', async () => { await expect(run(a, { Data: [['Tgl', 'Total'], ['x', 5]] }, { tanggal: 'Tgl', nilai: 'Total' })).rejects.toThrow('Belum ada tanggal'); });
