import { expect, test } from 'vitest';
import { both, d, warns } from '../../../tests/harness';
import a from './overdue';

test('yang lewat ditandai, yang akan datang tidak', async () => { const r = await both(a, { Data: [['Nama', 'Jatuh tempo'], ['A', d('2020-01-01')], ['B', d('2199-01-01')]] }, {}, [['Status jatuh tempo'], ['Terlambat'], ['']]); expect(r.summary).toBe('1 baris sudah lewat.'); });
test('tanggal kosong dan teks tidak ditandai', async () => { await both(a, { Data: [['Nama', 'Jatuh tempo'], ['A', d('2020-01-01')], ['B', null], ['C', 'nanti']] }, { tanggal: 'Jatuh tempo' }, [['Status jatuh tempo'], ['Terlambat'], [''], ['']]); });
test('kolom bukan tanggal diperingatkan', async () => { expect(warns(a, { Data: [['Nama', 'Ket'], ['A', 'x']] }, { tanggal: 'Ket' })[0]).toContain('sepertinya bukan tanggal'); });
