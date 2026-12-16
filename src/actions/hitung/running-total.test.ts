import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './running-total';

test('kumulatif dari atas ke bawah', async () => { const r = await both(a, { Data: [['Tgl', 'Masuk'], ['a', 10], ['b', 5], ['c', -3]] }, { kolom: 'Masuk' }, [['Masuk berjalan'], [10], [15], [12]]); expect(r.plan.formulas[0]).toBe('=SUM(B$2:B2)'); });
test('teks dan kosong tidak mengubah jumlah', async () => { await both(a, { Data: [['Tgl', 'Masuk'], ['a', 10], ['b', 'x'], ['c', null], ['d', 1]] }, { kolom: 'Masuk' }, [['Masuk berjalan'], [10], [10], [10], [11]]); });
test('tabel satu baris', async () => { await both(a, { Data: [['Tgl', 'Masuk'], ['a', 7]] }, { kolom: 'Masuk' }, [['Masuk berjalan'], [7]]); });
