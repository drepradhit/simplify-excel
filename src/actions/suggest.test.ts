import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { d, source, t, type Rows } from '../../tests/harness';
import { detectTable } from '../detect/table';
import { Ctx } from './ctx';
import { plan } from './run';
import { suggest } from './suggest';

const of = (sheets: Record<string, Rows>, name = Object.keys(sheets)[0]!) => {
  const src = source(sheets), table = detectTable(src, name)!, c = new Ctx(src, table), out = suggest(c, 20);
  // Saran yang muncul harus benar-benar bisa dijalankan
  for (const x of out) { expect(plan(x.action, x.input, new Ctx(src, table, x.other ? detectTable(src, x.other) : null), x.dest).patches.length, x.title).toBeGreaterThan(0); expect(x.title + x.why).not.toMatch(/undefined|null|NaN|—/); }
  return out;
};
const titles = (...a: Parameters<typeof of>) => of(...a).map((x) => x.title);

const kelas = [['Nama', 'Kelas', 'Tugas', 'UTS', 'UAS'], ['A', '7A', 60, 50, 55], ['B', '7B', 70, 61, 68], ['C', '7A', 71, 62, 69]];
test('rekap nilai: nilai akhir disarankan pertama', () => { const x = of({ Nilai: kelas }); expect(x[0]).toMatchObject({ title: 'Hitung nilai akhir dari Tugas, UTS, dan UAS', dest: { type: 'auto' } }); expect(x[0]!.action.id).toBe('weighted'); });
test('kolom Nilai akhir yang masih kosong langsung jadi tempat hasil', () => { const x = of({ Nilai: kelas.map((r, i) => [...r, i ? null : 'Nilai Akhir']) })[0]!; expect(x.dest).toEqual({ type: 'col', c: 5 }); expect(x.why).toBe('Hasilnya mengisi kolom Nilai Akhir yang masih kosong.'); });
test('nilai akhir sudah ada: bobotnya dibaca, lalu predikat, peringkat, rata-rata kelas', () => {
  const x = of({ Nilai: [[...kelas[0]!, 'Nilai akhir'], ...kelas.slice(1).map((r, i) => [...r, { f: `=C${i + 2}*30%+D${i + 2}*30%+E${i + 2}*40%`, v: 60 + i }])] });
  expect(x[0]!.why).toContain('Nilai akhir: 30%, 30%, 40%'); expect(x.map((y) => y.title)).toEqual(expect.arrayContaining(['Beri predikat A, B, C, D dari Nilai akhir', 'Beri peringkat dari Nilai akhir', 'Rata-rata Nilai akhir tiap Kelas']));
});
test('penjualan: total tiap baris, ambil dari sheet lain, rekap bulan', () => {
  const Barang = [['Kode', 'Nama barang'], ['X1', 'Pulpen'], ['X2', 'Buku']], Jual = [['Tanggal', 'Cabang', 'Kode', 'Jumlah', 'Harga'], [d('2026-01-02'), 'Garut', 'X1', 2, 1000], [d('2026-02-02'), 'Garut', 'X2', 3, 2000], [d('2026-02-03'), 'Bandung', 'X1', 1, 1000]];
  expect(titles({ Jual, Barang })).toEqual(expect.arrayContaining(['Hitung Jumlah x Harga tiap baris', 'Ambil Nama barang dari sheet Barang']));
  expect(titles({ Jual: Jual.map((r, i) => [...r, i ? 5000 : 'Total']), Barang })).toEqual(expect.arrayContaining(['Total tiap Cabang', 'Rekap Total per bulan']));
});
test('karyawan: umur, masa kerja, jam kerja', () => { expect(titles({ K: [['Nama', 'Tanggal lahir', 'Tanggal masuk', 'Jam masuk', 'Jam pulang'], ['A', d('1990-01-01'), d('2020-01-01'), t('08:00'), t('17:00')]] })).toEqual(expect.arrayContaining(['Hitung umur dari Tanggal lahir', 'Hitung masa kerja dari Tanggal masuk', 'Hitung jam kerja dari Jam masuk sampai Jam pulang'])); });
test('data berantakan: perbaikannya disarankan', () => { expect(titles({ B: [['Toko', 'Omzet'], ['  Maju', '1.250.000,50'], ['Jaya', '2.000.000'], [null, null], ['Abadi', '310.500,25']] })).toEqual(expect.arrayContaining(['Ubah teks di kolom Omzet jadi angka', 'Rapikan spasi di kolom Toko', 'Buang baris kosong di tengah tabel'])); });
test('tabel tanpa petunjuk tidak dipaksa punya saran', () => { expect(titles({ X: [['Kode', 'Catatan'], ['A', 'x'], ['B', 'y']] })).toEqual([]); });

const D = (i: number) => d(`2026-0${1 + (i % 6)}-1${i % 9}`), rep = (n: number, f: (i: number) => any[]) => Array.from({ length: n }, (_, i) => f(i)), P = <T,>(a: T[], i: number) => a[i % a.length]!;
/** Susunan kolom yang umum di kantor. Semua datanya karangan. */
const OFFICE: Record<string, Rows> = {
 'piutang': [['PT Maju'], ['Daftar Piutang'], [], ['No', 'Customer', 'No Invoice', 'Tgl Invoice', 'Jatuh Tempo', 'Nilai Tagihan', 'Terbayar', 'Sisa'], ...rep(20, (i) => [i + 1, P(['CV A', 'PT B', 'UD C'], i), `INV${i}`, D(i), D(i + 1), 100000 * i + 5000, 50000, 50000])],
 'pengeluaran kas': [['Tgl', 'Uraian', 'Akun', 'Debet', 'Kredit', 'Saldo'], ...rep(20, (i) => [D(i), `beli ${i}`, P(['Listrik', 'ATK', 'Transport'], i), i % 2 ? 0 : 5000, i % 2 ? 3000 : 0, 10000 + i])],
 'absensi': [['NIP', 'Nama Pegawai', 'Unit Kerja', 'Hadir', 'Sakit', 'Izin', 'Alpa'], ...rep(20, (i) => [1000 + i, `P${i}`, P(['HRD', 'Umum'], i), 20, 1, 0, 1])],
 'absen jam': [['Tanggal', 'Nama', 'Check In', 'Check Out'], ...rep(10, (i) => [D(i), `P${i % 4}`, t('08:05'), t('17:10')])],
 'gaji': [['No', 'Nama', 'Jabatan', 'Gapok', 'Tunj. Makan', 'Tunj. Transport', 'Lembur', 'BPJS', 'PPh21', 'THP'], ...rep(20, (i) => [i + 1, `P${i}`, P(['Staf', 'Spv'], i), 4e6, 3e5, 2e5, 1e5 * i, 1e5, 5e4, 4.5e6])],
 'gaji tanpa thp': [['Nama', 'Gaji Pokok', 'Tunjangan', 'Potongan', 'Gaji Bersih'], ...rep(5, (i) => [`P${i}`, 4e6, 3e5, 1e5, null])],
 'sales english': [['Order Date', 'Region', 'Product', 'Units Sold', 'Unit Price', 'Revenue'], ...rep(30, (i) => [D(i), P(['East', 'West'], i), P(['Pen', 'Book', 'Bag'], i), i + 1, 1000, 1000 * (i + 1)])],
 'sales tanpa total': [['Tgl Order', 'Nama Outlet', 'Produk', 'Qty', 'Hrg'], ...rep(30, (i) => [D(i), P(['T1', 'T2'], i), P(['Pen', 'Book'], i), i + 1, 1000])],
 'anggaran': [['Program', 'Pagu', 'Realisasi', 'Keterangan'], ...rep(8, (i) => [`Prog ${i}`, 1e7, 5e6 + i, ''])],
 'stok': [['Kode Barang', 'Nama Barang', 'Satuan', 'Stok Awal', 'Masuk', 'Keluar', 'Stok Akhir'], ...rep(20, (i) => [`B${i}`, `Brg ${i}`, P(['pcs', 'box'], i), 100, 10, 5, null])],
 'survei': [['Timestamp', 'Usia', 'Pendidikan', 'Q1', 'Q2', 'Q3', 'Q4'], ...rep(30, (i) => [D(i), 20 + i, P(['S1', 'SMA', 'S2'], i), 1 + (i % 5), 2, 3, 4])],
 'nilai kampus': [['NIM', 'Nama Mhs', 'Kehadiran', 'Tugas 1', 'Tugas 2', 'Mid Test', 'Final Test'], ...rep(20, (i) => [12000 + i, `M${i}`, 90, 80, 70 + i, 60, 75])],
 'kontrak': [['No Kontrak', 'Vendor', 'Tgl Mulai', 'Tgl Berakhir', 'Nilai Kontrak', 'PIC'], ...rep(12, (i) => [`K/${i}`, P(['V1', 'V2', 'V3'], i), D(i), D(i + 2), 1e7 + i, P(['Adi', 'Budi'], i)])],
 'pelanggan': [['Nama Lengkap', 'Email', 'No. Telp', 'Alamat', 'Kota'], ...rep(12, (i) => [`Org ${i}`, `a${i}@x.id`, `0812${i}`, 'Jl', P(['Bdg', 'Jkt'], i)])],
 'logistik tak umum': [['Resi', 'Kurir', 'Berat', 'Ongkir', 'Tgl Kirim', 'Tgl Sampai'], ...rep(20, (i) => [`R${i}`, P(['JNE', 'J&T'], i), i, 9000 + i, D(i), D(i + 1)])],
 'kolom aneh': [['X1', 'Abc', 'Jml Bln Ini', 'Jml Bln Lalu'], ...rep(20, (i) => [P(['a', 'b', 'c'], i), `z${i}`, i * 10, i * 9 + 1])],
 'cicilan': [['Nasabah', 'Pokok', 'Bunga', 'Tenor', 'Angsuran'], ...rep(10, (i) => [`N${i}`, 1e7, 0.01, 12, null])],
};
test.each([
  ['piutang', 'Total Nilai Tagihan tiap Customer', 'Tandai yang lewat Jatuh Tempo'], ['pengeluaran kas', 'Total Debet tiap Akun', 'Rekap Debet per bulan'], ['absensi', 'Total Hadir tiap Unit Kerja'], ['absen jam', 'Hitung jam kerja dari Check In sampai Check Out'],
  ['gaji', 'Total THP tiap Jabatan'], ['gaji tanpa thp', 'Hitung Gaji Bersih tiap baris'], ['sales english', 'Total Revenue tiap Region', 'Rekap Revenue per bulan'], ['sales tanpa total', 'Hitung Qty x Hrg tiap baris'], ['anggaran', 'Hitung capaian Realisasi dari Pagu'],
  ['stok', 'Hitung Stok Akhir tiap baris'], ['survei', 'Rata-rata Q1 sampai Q4 tiap baris'], ['nilai kampus', 'Hitung nilai akhir dari Kehadiran, Tugas 1, sampai Final Test'], ['kontrak', 'Total Nilai Kontrak tiap Vendor', 'Hitung lama dari Tgl Mulai sampai Tgl Berakhir'],
  ['pelanggan', 'Samakan format No. Telp'], ['logistik tak umum', 'Total Ongkir tiap Kurir', 'Hitung lama dari Tgl Kirim sampai Tgl Sampai'], ['kolom aneh', 'Total Jml Bln Lalu tiap X1'],
])('file kantor: %s', (name, first, ...more) => { const x = titles({ [name]: OFFICE[name]! }); expect(x[0]).toBe(first); expect(x).toEqual(expect.arrayContaining(more)); expect(x.join()).not.toMatch(/(Total|Jumlahkan|Rata-rata) (No|NIP|NIM|Saldo|Stok Akhir)\b/); });

test('semua sheet di file contoh', async () => {
  const seen: Record<string, string[]> = {};
  for (const file of ['uji-fitur', 'rekap-nilai', 'slip-gaji', 'stok-barang']) {
    const w = new ExcelJS.Workbook(); await w.xlsx.readFile(`fixtures/${file}.xlsx`);
    const sheets = Object.fromEntries(w.worksheets.map((s) => [s.name, Array.from({ length: s.rowCount }, (_, r) => Array.from({ length: s.columnCount }, (_, k) => { const x = s.getCell(r + 1, k + 1), v = x.value as any; if (x.isMerged && x.master !== x) return null; const raw = v && typeof v === 'object' && 'result' in v ? v.result : v, val = raw instanceof Date ? raw.getTime() / 864e5 + 25569 : raw && typeof raw === 'object' ? String(raw.text ?? '') : raw ?? null; return { v: val, ...(v?.formula ? { f: `=${v.formula}` } : {}), ...(x.numFmt ? { fmt: x.numFmt } : {}) }; }))]));
    for (const s of w.worksheets.filter((q) => q.rowCount > 1)) seen[`${file} ${s.name}`] = titles(sheets as never, s.name);
  }
  if (process.env.SHOW) console.log(JSON.stringify(seen, null, 1));
  expect(seen['rekap-nilai Nilai']![0]).toBe('Hitung nilai akhir dari Tugas, UTS, dan UAS'); expect(seen['uji-fitur Nilai']![0]).toBe('Hitung nilai akhir dari Tugas, UTS, dan UAS');
  expect(seen['uji-fitur Penjualan']).toEqual(expect.arrayContaining(['Total tiap Cabang', 'Ambil Nama Barang dari sheet Barang']));
});
