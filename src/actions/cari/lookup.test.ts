import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './lookup';

const Data = [['Kode', 'Qty'], ['B1', 2], ['b2', 1], ['ZZ', 4], [null, 3]];
const Barang = [['Kode', 'Nama', 'Harga'], ['B1', 'Buku', 5000], ['B2', 'Pensil', 2000], ['B1', 'Buku lama', 1]];
test('mengambil beberapa kolom dari sheet lain', async () => { const r = await both(a, { Data, Barang }, { kunci: 'Kode', kunciLain: 'Kode', ambil: ['Nama', 'Harga'] }, [['Nama', 'Harga'], ['Buku', 5000], ['Pensil', 2000], ['Tidak ditemukan', 'Tidak ditemukan'], ['Tidak ditemukan', 'Tidak ditemukan']]); expect(r.summary).toBe('4 sel tidak ketemu pasangannya.'); expect(r.issues.map((x) => x.text).join()).toContain('1 isi Kode muncul lebih dari sekali'); expect(r.plan.formulas[0]).toBe('=IFERROR(INDEX(Barang!$B$2:$B$4,MATCH(A2,Barang!$A$2:$A$4,0)),"Tidak ditemukan")'); });
test('kunci angka dan kunci teks tidak cocok, user ditawari perbaikan', async () => { const s = { Data: [['Kode', 'Qty'], [101, 2], [102, 1]], Barang: [['Kode', 'Nama'], ['101', 'Buku'], ['102', 'Pensil']] }; const r = await both(a, s, { kunci: 'Kode', kunciLain: 'Kode', ambil: ['Nama'], kosong: '-' }, [['Nama'], ['-'], ['-']]); expect(r.issues[0]!.fixes?.[0]!.label).toBe('Ubah jadi angka'); });
test('sel sumber kosong tampil 0 dan diperingatkan', async () => { const r = await both(a, { Data: [['Kode', 'Qty'], ['A', 1]], Barang: [['Kode', 'Stok'], ['A', null], ['B', 5]] }, { kunci: 'Kode', kunciLain: 'Kode', ambil: ['Stok'] }, [['Stok'], [0]]); expect(r.issues[0]!.text).toContain('akan tampil sebagai 0'); });
