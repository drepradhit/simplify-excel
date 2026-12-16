import { expect, test } from 'vitest';
import { both, d, errors } from '../../../tests/harness';
import a from './cross';

const Data = [['Cabang', 'Tgl', 'Total'], ['Bdg', d('2026-01-05'), 10], ['Jkt', d('2026-02-01'), 20], ['Bdg', d('2026-01-31'), 5], ['Bdg', d('2026-02-28'), 1]];
test('cabang ke bawah, bulan ke samping', async () => { await both(a, { Data }, { kolom: 'Tgl' }, [['Cabang', 46023, 46054, 'Total'], ['Bdg', 15, 1, 16], ['Jkt', 0, 20, 20], ['Total', 15, 21, 36]]); });
test('jumlah data dan rata-rata, kelompok kosong diperingatkan', async () => { const s = { Data: [['Kota', 'Jenis', 'Total'], ['Bdg', 'A', 10], ['Bdg', 'B', null], ['Jkt', 'A', 30], [null, 'A', 1]] }; const r = await both(a, s, { cara: 'COUNTIFS', baris: 'Kota', kolom: 'Jenis' }, [['Kota', 'A', 'B', 'Total'], ['Bdg', 1, 1, 2], ['Jkt', 1, 0, 1], ['Total', 2, 1, 3]]); expect(r.issues[0]!.text).toContain('1 baris tanpa Kota'); await both(a, s, { cara: 'AVERAGEIFS', nilai: 'Total', baris: 'Kota', kolom: 'Jenis' }, [['Kota', 'A', 'B'], ['Bdg', 10, ''], ['Jkt', 30, '']]); });
test('kolom yang sama ditolak', async () => { expect(errors(a, { Data }, { baris: 'Cabang', kolom: 'Cabang' })).toEqual(['Pilih dua kolom yang berbeda.']); });
