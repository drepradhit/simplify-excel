import { cell, changedParts, expect, test } from './app';

test('total per kelompok', async ({ app }) => {
  await app.open('stok-barang.xlsx'); await app.task('Hitung dengan syarat', 'Total per kelompok');
  await app.preview('Preview di sheet baru "Total per Cabang"'); await app.apply();
  const { name, book, bytes } = await app.download();
  expect(name).toBe('stok-barang - hasil.xlsx');
  expect(cell(book, 'Total per Cabang', 'B2')).toEqual({ f: expect.stringMatching(/^SUMIFS\(/), v: 1552500 });
  const changed = changedParts('stok-barang.xlsx', bytes); expect(changed).toContain('xl/worksheets/sheet3.xml');
  expect(['[Content_Types].xml', 'docProps/app.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/workbook.xml', 'xl/worksheets/sheet3.xml']).toEqual(expect.arrayContaining(changed));
});

test('ambil data dari tabel lain', async ({ app }) => {
  await app.open('stok-barang.xlsx'); await app.task('Cari dan cocokkan', 'Ambil data dari tabel lain');
  await app.pick(/Kolom yang diambil/, /Nama Barang/, /Pemasok/); await app.preview('Preview di kolom H sampai I'); await app.preview('30 sel tidak ketemu'); await app.apply();
  const { book, bytes } = await app.download();
  expect(cell(book, 'Penjualan', 'H2')).toEqual({ f: expect.stringContaining('INDEX(Master!'), v: 'Pulpen' });
  expect(cell(book, 'Penjualan', 'I3').v).toBe('Tidak ditemukan');
  expect(changedParts('stok-barang.xlsx', bytes).filter((x) => x.startsWith('xl/') && !/styles|workbook/.test(x))).toEqual(['xl/worksheets/sheet1.xml']);
});

test('hapus duplikat', async ({ app }) => {
  await app.open('stok-barang.xlsx'); await app.task('Rapikan data', 'Hapus baris duplikat');
  // Semua kolom terpilih dari awal, jadi yang diklik adalah kolom yang dilepas
  await app.pick(/Kolom/, /^Tanggal/, /^Kode/, /^Barang/, /^Jumlah/, /^Harga/, /^Total Harga/); await app.preview('Preview di sheet baru'); await app.apply();
  const { book } = await app.download(), ws = book.worksheets.at(-1)!;
  const shops = ws.getColumn(2).values.filter((x) => typeof x === 'string').slice(1);
  expect(shops).toEqual([...new Set(shops)]); expect(shops).toHaveLength(3);
  expect(book.getWorksheet('Penjualan')!.getCell('A61').value).not.toBeNull();
});

test('label otomatis, batalkan, ulangi', async ({ app, page }) => {
  await app.open('rekap-nilai.xlsx'); await app.task('Kondisi dan label', 'Label bertingkat (A, B, C, D)');
  await app.preview(/Preview di/); await app.apply();
  await page.getByRole('button', { name: 'Batalkan' }).click(); await expect(page.getByRole('button', { name: 'Batalkan' })).toBeDisabled();
  await page.getByRole('button', { name: 'Ulangi' }).click(); await expect(page.getByRole('button', { name: 'Batalkan' })).toBeEnabled();
  const { book } = await app.download(); let found = 0;
  book.getWorksheet('Nilai')!.eachRow((r) => r.eachCell((c) => { if (/^IF\(|^IFS\(/.test(c.formula ?? '')) found++; })); expect(found).toBeGreaterThan(5);
});

test('gabung kolom', async ({ app }) => {
  await app.open('stok-barang.xlsx'); await app.task('Olah teks', 'Gabungkan beberapa kolom');
  await app.pick(/Kolom yang digabung/, /^Kode/, /^Barang/); await app.preview('Preview di kolom H'); await app.apply();
  const { book } = await app.download(); expect(cell(book, 'Penjualan', 'H2')).toEqual({ f: expect.stringContaining('C2'), v: 'BRG-01 Pulpen' });
});

test('download tanpa perubahan sama byte per byte', async ({ app }) => {
  await app.open('drawings.xlsx'); const { bytes } = await app.download(); expect(changedParts('drawings.xlsx', bytes)).toEqual([]);
});
