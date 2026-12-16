import { expect, test } from 'vitest';
import { both, d, errors, run } from '../../../tests/harness';
import a from './text-to-date';

test('hari dulu, pemisah campur', async () => { await both(a, { Data: [['No', 'Tgl'], [1, '25/12/2026'], [2, '3-4-2026'], [3, d('2026-01-02')], [4, null]] }, { kolom: 'Tgl' }, [['Tgl (tanggal)'], [46381], [46115], [46024], ['']]); });
test('nama bulan Indonesia ditulis sebagai nilai', async () => { const r = await run(a, { Data: [['No', 'Tgl'], [1, '17 Agustus 2026'], [2, '1 Okt 26'], [3, 'besok']] }, { kolom: 'Tgl' }); expect(r.out).toEqual([['Tgl (tanggal)'], [46251], [46296], ['besok']]); expect(r.plan.values).toBe(true); });
test('"03/04/2026" ditanyakan dulu', async () => { const s = { Data: [['No', 'Tgl'], [1, '03/04/2026'], [2, '05/06/2026']] }; expect(errors(a, s, { kolom: 'Tgl' })[0]).toBe('"03/04/2026" bisa berarti 3 April atau 4 Maret. Pilih urutannya.'); await both(a, s, { kolom: 'Tgl', urutan: 'mdy' }, [['Tgl (tanggal)'], [46085], [46148]]); await both(a, s, { kolom: 'Tgl', urutan: 'dmy' }, [['Tgl (tanggal)'], [46115], [46178]]); });
