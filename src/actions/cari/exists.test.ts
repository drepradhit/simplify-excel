import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './exists';

const Peserta = [['NIS', 'Nama'], [101, 'A'], ['102', 'B']];
test('ada dan tidak ada', async () => { const r = await both(a, { Data: [['NIS', 'X'], [101, 1], [999, 2]], Peserta }, { kolom: 'NIS', lain: 'NIS' }, [['NIS di Peserta'], ['Ada'], ['Tidak ada']]); expect(r.summary).toContain('1 baris tidak ada'); });
test('angka 102 cocok dengan teks "102", sel kosong dilewati', async () => { await both(a, { Data: [['NIS', 'X'], [102, 1], [null, 2], ['101', 3]], Peserta }, { kolom: 'NIS', lain: 'NIS' }, [['NIS di Peserta'], ['Ada'], [''], ['Ada']]); });
test('tulisan bisa diganti', async () => { await both(a, { Data: [['NIS', 'X'], [5, 1]], Peserta }, { kolom: 'NIS', lain: 'NIS', ya: 'Hadir', tidak: 'Absen' }, [['NIS di Peserta'], ['Absen']]); });
