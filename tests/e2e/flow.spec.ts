import { cell, changedParts, expect, fixture, test } from './app';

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

test('klik judul kolom di grid mengisi form', async ({ app, page }) => {
  await app.open('stok-barang.xlsx'); await app.task('Hitung dengan syarat', 'Total per kelompok');
  await app.preview('Total per Cabang'); await page.getByRole('tab', { name: 'Penjualan' }).click();
  await page.getByRole('button', { name: /^Kolom kelompok/ }).focus();
  const grid = (await page.locator('.grid').boundingBox())!;
  await page.mouse.click(grid.x + 46 + 98 * 2 + 40, grid.y + 11); // judul kolom C
  await app.preview('Total per Kode');
});

test('ubah isi sel lalu download', async ({ app, page }) => {
  await app.open('stok-barang.xlsx'); const grid = (await page.locator('.grid').boundingBox())!;
  await page.mouse.click(grid.x + 46 + 98 + 40, grid.y + 50); await expect(page.locator('.name-box')).toHaveText('B2');
  await page.keyboard.type('Depok'); await page.keyboard.press('Enter'); await expect(page.getByRole('button', { name: 'Batalkan' })).toBeEnabled();
  const { book, bytes } = await app.download(); expect(cell(book, 'Penjualan', 'B2').v).toBe('Depok');
  expect(changedParts('stok-barang.xlsx', bytes).filter((x) => /sheet\d|drawing|media|theme|styles/.test(x))).toEqual(['xl/worksheets/sheet1.xml']);
});

test('angka yang tersimpan sebagai teks bisa diperbaiki', async ({ app, page }) => {
  await app.open('penjualan.csv'); await app.task('Hitung dengan syarat', 'Total per kelompok');
  await page.getByRole('button', { name: 'Ubah jadi angka' }).click(); await expect(page.getByText('tersimpan sebagai teks')).toHaveCount(0);
  await app.preview(/Preview di/);
});

test('tabel dari file kedua', async ({ app, page }) => {
  await app.open('penjualan.csv'); await app.task('Cari dan cocokkan', 'Ambil data dari tabel lain');
  await page.getByRole('button', { name: /^Tabel sumber/ }).click();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /file lain/i }).click()]);
  await chooser.setFiles(fixture('stok-barang.xlsx')); await page.getByRole('button', { name: /^Master/ }).click();
  await expect(page.getByRole('tab', { name: 'Master' })).toBeVisible();
});

for (const [label, file, text] of [
  ['kosong', { name: 'kosong.xlsx', mimeType: 'application/octet-stream', buffer: Buffer.alloc(0) }, 'File ini tidak ada isinya.'],
  ['rusak', { name: 'rusak.xlsx', mimeType: 'application/octet-stream', buffer: Buffer.from('PK\x03\x04rusak') }, 'File ini rusak'],
  ['bukan Excel', { name: 'foto.xlsx', mimeType: 'application/octet-stream', buffer: Buffer.from('\x89PNG\r\n') }, 'Ini bukan file Excel.'],
  ['xls lama', { name: 'lama.xls', mimeType: 'application/octet-stream', buffer: Buffer.concat([Buffer.from('d0cf11e0a1b11ae1', 'hex'), Buffer.from('Workbook', 'utf16le'), Buffer.alloc(600)]) }, /format Excel lama|dikunci password/],
] as const) test(`file ${label} diberi pesan yang jelas`, async ({ page }) => {
  await page.goto('/'); const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Pilih file' }).click()]);
  await chooser.setFiles(file); await expect(page.getByRole('alert')).toContainText(text);
});
