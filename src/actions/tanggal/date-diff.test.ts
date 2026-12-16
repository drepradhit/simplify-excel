import { expect, test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './date-diff';

const Data = [['Mulai', 'Selesai'], [d('2026-01-31'), d('2026-03-01')], [d('2026-03-01'), d('2026-01-31')], [d('2026-01-01'), null]];
test('selisih hari, minus kalau terbalik', async () => { await both(a, { Data }, {}, [['Selisih hari'], [29], [-29], ['']]); });
test('selisih bulan dan tahun penuh', async () => { await both(a, { Data }, { satuan: 'M' }, [['Selisih bulan'], [1], [-1], ['']]); await both(a, { Data: [['Mulai', 'Selesai'], [d('2020-02-29'), d('2026-02-28')]] }, { satuan: 'Y' }, [['Selisih tahun'], [5]]); });
test('teks jadi error dan diperingatkan', async () => { const r = await both(a, { Data: [['Mulai', 'Selesai'], [d('2026-01-01'), 'nanti'], [d('2026-01-01'), d('2026-01-02')]] }, { akhir: 'Selesai' }, [['Selisih hari'], ['#VALUE!'], [1]]); expect(r.ctx.col(1).type).toBe('date'); });
