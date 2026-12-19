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

test('layar awal cuma berisi pilih file, panel muncul setelah file masuk', async ({ app, page }) => {
  await page.goto('/'); await expect(page.getByRole('button')).toHaveCount(1); await expect(page.getByRole('button', { name: 'Pilih file' })).toBeVisible();
  await app.open('uji-fitur.xlsx'); await expect(page.getByRole('button', { name: /^Kategori/ })).toBeVisible(); await expect(page.getByRole('button', { name: 'Pilih file' })).toHaveCount(0);
});

test('blok satu baris beserta sel kosong, hasilnya masuk ke sel kosong itu', async ({ app, page }) => {
  await app.open('uji-fitur.xlsx'); await page.getByRole('tab', { name: 'Target' }).click();
  const grid = (await page.locator('.grid').boundingBox())!, X = { B: 152, G: 608, H: 704 };
  const drag = async (from: number, to: number, row: number) => { const y = grid.y + 10 + 20 * row; await page.mouse.move(grid.x + from, y); await page.mouse.down(); await page.mouse.move(grid.x + to, y, { steps: 8 }); await page.mouse.up(); };
  // Diblok dulu, baru pilih pekerjaannya
  await drag(X.B, X.H, 2); await app.task('Hitung', 'Rata-rata'); await app.preview('Rata-rata B2:G2: 2.625.000'); await app.apply();
  // Diblok tanpa sel kosong: hasilnya di sel sebelahnya dan ikut pindah dengan bloknya, kecuali tempatnya sudah diklik sendiri
  await drag(X.B, X.G, 4); await app.preview('Preview di sel H4');
  await drag(X.B, X.G, 3); await app.preview('Preview di sel H3. Rata-rata B3:G3: 2.875.000'); await page.mouse.click(grid.x + X.H, grid.y + 110); await app.preview('Preview di sel H5'); await drag(X.B, X.G, 3); await app.preview('Preview di sel H5. Rata-rata B3:G3'); await page.mouse.click(grid.x + X.H, grid.y + 70); await app.preview('Preview di sel H3'); await app.apply();
  const { book, bytes } = await app.download();
  expect(cell(book, 'Target', 'H2')).toEqual({ f: 'AVERAGE($B$2:$G$2)', v: 2625000 }); expect(cell(book, 'Target', 'H3')).toEqual({ f: 'AVERAGE($B$3:$G$3)', v: 2875000 });
  expect(changedParts('uji-fitur.xlsx', bytes).filter((x) => /worksheets/.test(x))).toHaveLength(1);
});

test('batalkan tidak memasang preview yang sama lagi, dan isiannya bisa dibuka lagi', async ({ app, page }) => {
  await app.open('rekap-nilai.xlsx'); await app.task('Urutkan dan saring', 'Kasih peringkat'); await app.preview('Preview di kolom G'); await app.apply();
  await page.getByRole('button', { name: 'Batalkan' }).click(); await expect(page.locator('.applied')).toContainText('Dibatalkan.');
  await page.waitForTimeout(1200); await expect(page.locator('.result')).toHaveCount(0);
  await page.getByRole('button', { name: 'Ulangi' }).click(); await expect(page.locator('.applied')).toContainText('sudah masuk ke kolom G'); await page.waitForTimeout(1200); await expect(page.locator('.result')).toHaveCount(0);
  await page.getByRole('button', { name: 'Batalkan' }).click(); await page.getByRole('button', { name: 'Buka isiannya lagi' }).click(); await app.preview('Preview di kolom G');
});

test('pintasan undo dan redo di grid memakai riwayat yang sama dengan tombolnya', async ({ app, page }) => {
  await app.open('rekap-nilai.xlsx'); await app.task('Urutkan dan saring', 'Kasih peringkat'); await app.preview('Preview di kolom G'); await app.apply();
  const grid = (await page.locator('.grid').boundingBox())!, bar = page.locator('.formula-bar code'), undo = page.getByRole('button', { name: 'Batalkan' }), redo = page.getByRole('button', { name: 'Ulangi' }), at = () => page.mouse.click(grid.x + 300, grid.y + 71);
  await at(); await expect(bar).toHaveText('60'); await page.keyboard.type('11'); await page.keyboard.press('Enter'); await expect(undo).toHaveAttribute('title', 'Batalkan: Ubah isi sel'); await at(); await expect(bar).toHaveText('11');
  await page.keyboard.press('ControlOrMeta+z'); await expect(bar).toHaveText('60'); await expect(redo).toBeEnabled(); await expect(undo).toHaveAttribute('title', 'Batalkan: Kasih peringkat');
  await page.keyboard.press('ControlOrMeta+z'); await expect(undo).toBeDisabled();
  await page.keyboard.press('ControlOrMeta+Shift+z'); await page.keyboard.press('ControlOrMeta+Shift+z'); await expect(redo).toBeDisabled();
  const { book } = await app.download(); expect(cell(book, 'Nilai', 'C2').v).toBe(11); expect(cell(book, 'Nilai', 'G2').f).toContain('RANK');
});

test('saran nilai akhir: bobot kebaca dari file, hasilnya rumus, lanjut ke saran berikutnya', async ({ app, page }) => {
  await app.open('uji-fitur.xlsx'); await page.getByRole('tab', { name: 'Nilai' }).click();
  await page.getByRole('button', { name: /^Hitung nilai akhir dari Tugas, UTS, dan UAS/ }).click(); await app.preview('Preview di kolom G');
  await expect(page.getByRole('textbox', { name: 'Bobot 3' })).toHaveValue('40');
  await page.getByRole('textbox', { name: 'Bobot 3' }).fill('50'); await expect(page.getByRole('alert')).toContainText('110%'); await page.getByRole('textbox', { name: 'Bobot 1' }).fill('20'); await app.preview('Preview di kolom G'); await app.apply();
  await page.getByRole('button', { name: /^Beri peringkat dari Nilai Akhir/ }).click(); await app.preview('Preview di kolom H'); await app.apply();
  const { book } = await app.download(); expect(cell(book, 'Nilai', 'G2')).toEqual({ f: 'IF(COUNT(C2:E2)=0,"",ROUND(C2*20%+D2*30%+E2*50%,2))', v: 72.7 }); expect(cell(book, 'Nilai', 'H2').f).toContain('RANK');
});

for (const mod of ['Meta', 'Control']) test(`${mod}+Z jalan di grid, di kotak cari, dan saat hasilnya masih preview`, async ({ app, page }) => {
  await app.open('rekap-nilai.xlsx'); const redo = page.getByRole('button', { name: 'Ulangi' }), undo = page.getByRole('button', { name: 'Batalkan' }), grid = (await page.locator('.grid').boundingBox())!, bar = page.locator('.formula-bar code');
  await app.task('Urutkan dan saring', 'Kasih peringkat'); await app.preview('Preview di kolom G');
  await page.keyboard.press(`${mod}+z`); await expect(page.locator('.applied')).toContainText('Preview ditutup'); await expect(undo).toBeDisabled();
  await page.keyboard.press(`${mod}+Shift+z`); await app.preview('Preview di kolom G'); await app.apply();
  await page.getByRole('combobox', { name: /Cari pekerjaan/ }).click(); await page.keyboard.press(`${mod}+z`); await expect(page.locator('.applied')).toContainText('Dibatalkan.'); await page.keyboard.press('Escape');
  await page.mouse.click(grid.x + 300, grid.y + 71); await page.keyboard.type('11'); await page.keyboard.press('Enter'); await expect(undo).toBeEnabled();
  await page.keyboard.press(`${mod}+z`); await expect(redo).toBeEnabled(); await page.mouse.click(grid.x + 300, grid.y + 71); await expect(bar).toHaveText('60');
});

test('klik dobel sel tanpa mengetik tidak menahan undo, dan undo saat mengetik hanya mengubah teksnya', async ({ app, page }) => {
  await app.open('rekap-nilai.xlsx'); const grid = (await page.locator('.grid').boundingBox())!, bar = page.locator('.formula-bar code'), undo = page.getByRole('button', { name: 'Batalkan' }), redo = page.getByRole('button', { name: 'Ulangi' }), x = grid.x + 300, y = grid.y + 71;
  await page.mouse.click(x, y); await expect(bar).toHaveText('60'); await page.keyboard.type('11'); await page.keyboard.press('Enter'); await expect(undo).toBeEnabled();
  await page.mouse.dblclick(x, y); await page.keyboard.press('ControlOrMeta+z'); await expect(bar).toHaveText('60'); await expect(redo).toBeEnabled();
  await page.mouse.dblclick(x, y); await page.keyboard.press('ControlOrMeta+Shift+z'); await expect(bar).toHaveText('11'); await expect(undo).toBeEnabled();
  await page.mouse.dblclick(x, y); await page.keyboard.type('5'); await page.keyboard.press('ControlOrMeta+z'); await page.keyboard.press('Escape'); await expect(undo).toBeEnabled(); await expect(bar).toHaveText('11');
});

test('file yang ditarik memunculkan keadaan siap dilepas, lalu terbuka saat dilepas', async ({ page }) => {
  await page.goto('/'); const start = page.locator('.start-page'), data = await page.evaluateHandle(() => { const d = new DataTransfer(); d.items.add(new File(['Nama,Nilai\nA,1\nB,2'], 'kecil.csv', { type: 'text/csv' })); return d; });
  await page.dispatchEvent('.drop', 'dragenter', { dataTransfer: data }); await expect(start).toHaveClass(/over/); await expect(page.getByText('Lepas filenya di sini')).toBeVisible();
  await page.dispatchEvent('.drop', 'dragleave', { dataTransfer: data }); await expect(start).not.toHaveClass(/over/);
  await page.dispatchEvent('.drop', 'dragenter', { dataTransfer: data }); await page.dispatchEvent('.drop', 'drop', { dataTransfer: data }); await expect(page.getByRole('tab').first()).toBeVisible(); await expect(start).toHaveCount(0);
});

test('Kembali lalu Maju di browser tidak menghilangkan file dan pekerjaannya', async ({ app, page }) => {
  await app.open('rekap-nilai.xlsx'); const start = page.locator('.start-page'), undo = page.getByRole('button', { name: 'Batalkan' }); await expect(start).toHaveCount(0);
  await app.task('Urutkan dan saring', 'Kasih peringkat'); await app.preview('Preview di kolom G'); await app.apply();
  await page.evaluate(() => history.back()); await expect(start).toBeVisible(); await expect(undo).toHaveCount(0); await page.keyboard.press('ControlOrMeta+z'); await page.keyboard.type('99');
  await page.evaluate(() => history.forward()); await expect(start).toHaveCount(0); await expect(undo).toBeEnabled(); await expect(page.locator('.applied')).toContainText('sudah masuk ke kolom G');
  await page.evaluate(() => history.back()); await page.getByRole('button', { name: 'Kembali ke rekap-nilai.xlsx' }).click(); await expect(start).toHaveCount(0);
  const { book } = await app.download(); expect(cell(book, 'Nilai', 'G2').f).toContain('RANK'); expect(cell(book, 'Nilai', 'A1').v).not.toBe(99);
  // File lain dibuka dari layar awal, lalu Kembali dan Maju lagi
  await page.evaluate(() => history.back()); const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Pilih file' }).click()]); await chooser.setFiles(fixture('stok-barang.xlsx'));
  await expect(page.locator('.file')).toHaveText('stok-barang.xlsx'); await expect(start).toHaveCount(0); await page.evaluate(() => history.back()); await expect(start).toBeVisible(); await page.evaluate(() => history.forward()); await expect(start).toHaveCount(0); await expect(page.locator('.file')).toHaveText('stok-barang.xlsx');
});

test('layar memuat bawaan grid tidak menutupi layar awal', async ({ app, page }) => { await app.open('stok-barang.xlsx'); await expect(page.locator('.start-page')).toHaveCount(0); expect(await page.locator('.sheet').evaluate((e) => getComputedStyle(e).isolation)).toBe('isolate'); });
