import { expect, test } from 'vitest';
import { both, d, errors, warns } from '../../../tests/harness';
import a from './sum-between-dates';

const Data = [['Tgl', 'Total'], [d('2026-01-31'), 1], [d('2026-02-01'), 10], [{ v: 46081.75, fmt: 'dd/mm/yyyy hh:mm' }, 100], [d('2026-03-01'), 1000]];
test('kedua tanggal ikut, termasuk yang ada jamnya', async () => { await both(a, { Data }, { nilai: 'Total', tanggal: 'Tgl', awal: '2026-02-01', akhir: '2026-02-28' }, [['Total Total', 110]]); });
test('tanggal berupa teks diperingatkan', async () => { expect(warns(a, { Data: [...Data, ['05/02/2026', 5]] }, { nilai: 'Total', tanggal: 'Tgl', awal: '2026-02-01', akhir: '2026-02-28' })[0]).toContain('1 tanggal di kolom Tgl tersimpan sebagai teks'); });
test('urutan terbalik ditolak, di luar rentang hasilnya nol', async () => { expect(errors(a, { Data }, { nilai: 'Total', tanggal: 'Tgl', awal: '2026-03-01', akhir: '2026-02-01' })).toHaveLength(1); await both(a, { Data }, { nilai: 'Total', tanggal: 'Tgl', awal: '2027-01-01', akhir: '2027-02-01' }, [['Total Total', 0]]); });
