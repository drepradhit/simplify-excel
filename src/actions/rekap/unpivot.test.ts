import { expect, test } from 'vitest';
import { both, errors, run } from '../../../tests/harness';
import a from './unpivot';

const Data = [['Nama', 'Jan', 'Feb'], ['A', 1, 2], ['B', null, 4]];
test('kolom bulan jadi baris, kosong dilewati', async () => { await both(a, { Data }, { tetap: ['Nama'], lebar: ['Jan', 'Feb'] }, [['Nama', 'Keterangan', 'Nilai'], ['A', 'Jan', 1], ['A', 'Feb', 2], ['B', 'Feb', 4]]); });
test('header berupa tanggal tetap terbaca', async () => { const r = await run(a, { Data: [['Nama', 'Kode', 'Q1', 'Q2'], ['A', 'x', 1, 0]] }, { tetap: ['Nama', 'Kode'], lebar: ['Q1', 'Q2'] }); expect(r.out).toEqual([['Nama', 'Kode', 'Keterangan', 'Nilai'], ['A', 'x', 'Q1', 1], ['A', 'x', 'Q2', 0]]); });
test('kolom dipilih dua kali ditolak', async () => { expect(errors(a, { Data }, { tetap: ['Nama', 'Jan'], lebar: ['Jan', 'Feb'] })[0]).toContain('Jan dipilih di dua tempat'); });
