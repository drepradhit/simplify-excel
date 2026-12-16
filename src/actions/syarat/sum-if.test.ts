import { test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './sum-if';

const Data = [['Kota', 'Tgl', 'Total'], ['Bandung', d('2026-01-05'), 10], ['Cimahi', d('2026-02-01'), 20], ['Bandung', d('2026-02-10'), 30], ['Bandung*', d('2026-03-01'), 40]];
test('satu syarat teks, bintang dibaca apa adanya', async () => { await both(a, { Data }, { nilai: 'Total', syarat: [{ c: 'Kota', op: '=', v: 'bandung' }] }, [['Total Total', 40]]); await both(a, { Data }, { nilai: 'Total', syarat: [{ c: 'Kota', op: '=', v: 'Bandung*' }] }, [['Total Total', 40]]); await both(a, { Data }, { nilai: 'Total', syarat: [{ c: 'Kota', op: 'contains', v: '*' }] }, [['Total Total', 40]]); });
test('beberapa syarat dengan tanggal dan angka', async () => { await both(a, { Data }, { nilai: 'Total', syarat: [{ c: 'Kota', op: 'starts', v: 'Ban' }, { c: 'Tgl', op: '>=', v: '2026-02-01' }, { c: 'Total', op: '<', v: '40' }] }, [['Total Total', 30]]); });
test('tidak ada yang memenuhi', async () => { await both(a, { Data }, { nilai: 'Total', syarat: [{ c: 'Kota', op: '=', v: 'Solo' }] }, [['Total Total', 0]]); });
