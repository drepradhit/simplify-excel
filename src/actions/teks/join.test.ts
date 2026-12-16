import { expect, test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './join';

test('digabung dengan spasi', async () => { const r = await both(a, { Data: [['Depan', 'Belakang'], ['Budi', 'Santoso'], ['Ani', 'Wati']] }, { kolom: ['Depan', 'Belakang'] }, [['Depan Belakang'], ['Budi Santoso'], ['Ani Wati']]); expect(r.plan.formulas[0]).toBe('=A2&" "&B2'); });
test('sel kosong tidak meninggalkan pemisah ganda', async () => { await both(a, { Data: [['Jalan', 'Kec', 'Kota'], ['A', null, 'Bdg'], [null, 'B', 'Jkt'], ['C', 'D', null]] }, { kolom: ['Jalan', 'Kec', 'Kota'], pemisah: ', ' }, [['Jalan Kec Kota'], ['A, Bdg'], ['B, Jkt'], ['C, D']]); });
test('tanggal ditulis sebagai tanggal, bukan angka', async () => { await both(a, { Data: [['Nama', 'Tgl'], ['A', d('2026-03-05')]] }, { kolom: ['Nama', 'Tgl'], pemisah: ' - ' }, [['Nama Tgl'], ['A - 05/03/2026']]); });
