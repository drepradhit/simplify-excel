import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './lookup-last';

const Data = [['Tgl', 'Nama', 'Total'], [1, 'Ani', 10], [2, 'Budi', 20], [3, 'ani', 30], [4, 'Budi', null]];
test('mengambil baris paling bawah', async () => { await both(a, { Data }, { nama: 'Nama', x: 'Ani', ambil: 'Total' }, [['Total terakhir Ani', 30]]); });
test('kode berupa angka', async () => { await both(a, { Data: [['Kode', 'Total'], [7, 1], [7, 2], [8, 3]] }, { nama: 'Kode', x: '7', ambil: 'Total' }, [['Total terakhir 7', 2]]); });
test('nama tidak ada', async () => { await both(a, { Data }, { nama: 'Nama', x: 'Zed', ambil: 'Total' }, [['Total terakhir Zed', 'Tidak ditemukan']]); });
