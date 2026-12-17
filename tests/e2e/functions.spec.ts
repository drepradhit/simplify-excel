import { strToU8, zipSync } from 'fflate';
import { cell, expect, test } from './app';

test('fungsi per baris jadi kolom baru dengan rumus asli', async ({ app, page }) => {
  await app.open('stok-barang.xlsx'); await app.task('Matematika', 'Bulatkan ke atas', 'ROUNDUP');
  await page.getByRole('combobox', { name: 'Angka', exact: true }).fill('[Total Harga]/3'); await page.getByRole('combobox', { name: 'Angka di belakang koma' }).fill('-3');
  await app.preview('Preview di kolom H'); await app.apply();
  const { book } = await app.download(); expect(cell(book, 'Penjualan', 'H2')).toEqual({ f: 'ROUNDUP(G2/3,-3)', v: 2000 });
});

test('klik kolom di grid mengisi fungsi, hasil melebar ke sheet baru', async ({ app, page }) => {
  await app.open('stok-barang.xlsx'); await app.task('Pencarian dan referensi', 'Daftar tanpa duplikat', 'UNIQUE');
  const grid = (await page.locator('.grid').boundingBox())!; await page.getByRole('combobox', { name: 'Rentang' }).focus();
  await page.mouse.click(grid.x + 46 + 98 + 30, grid.y + 11); await expect(page.getByRole('combobox', { name: 'Rentang' })).toHaveValue('[Cabang]');
  await app.preview('sheet baru'); await expect(page.locator('.issues')).toContainText('baru ada di Excel 2021');
  // Ganti pekerjaan: preview hilang dan kembali ke sheet asalnya, bukan ke sheet tetangga
  await app.task('Pencarian dan referensi', 'Tukar baris jadi kolom', 'TRANSPOSE'); await expect(page.getByRole('tab', { name: 'Penjualan' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText(/Preview siap/)).toHaveCount(0);
});

test('fungsi terbatas menampilkan alasannya tanpa tombol', async ({ app, page }) => {
  await app.open('stok-barang.xlsx'); await app.task('Belum bisa di sini', 'Riwayat harga saham', 'STOCKHISTORY');
  await expect(page.getByText(/Belum bisa dipakai di sini: butuh layanan/)).toBeVisible(); await expect(page.getByRole('button', { name: 'Terapkan' })).toHaveCount(0);
});

test('cari nama fungsi', async ({ app, page }) => {
  await app.open('stok-barang.xlsx'); await page.getByRole('combobox', { name: /Cari pekerjaan/ }).fill('textjoin');
  await expect(page.getByRole('option').filter({ hasText: 'TEXTJOIN' })).toBeVisible();
});

const book = (cells: string) => { const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', O = 'http://schemas.openxmlformats.org/'; return Buffer.from(zipSync({
  '[Content_Types].xml': strToU8(`${X}<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`),
  '_rels/.rels': strToU8(`${X}<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="r1" Type="${O}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
  'xl/workbook.xml': strToU8(`${X}<workbook xmlns="${O}spreadsheetml/2006/main" xmlns:r="${O}officeDocument/2006/relationships"><sheets><sheet name="A" sheetId="1" r:id="r1"/></sheets></workbook>`),
  'xl/_rels/workbook.xml.rels': strToU8(`${X}<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="r1" Type="${O}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`),
  'xl/worksheets/sheet1.xml': strToU8(`${X}<worksheet xmlns="${O}spreadsheetml/2006/main"><sheetData>${cells}</sheetData></worksheet>`),
})); };

test('file jahat tidak bisa menghubungi internet lewat rumusnya', async ({ page }) => {
  const out: string[] = []; page.on('response', (r) => { if (!r.url().startsWith('http://localhost:4199/') && /^https?:/.test(r.url())) out.push(r.url()); });
  await page.goto('/'); const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Pilih file' }).click()]);
  await chooser.setFiles({ name: 'jahat.xlsx', mimeType: '', buffer: book('<row r="1"><c r="A1"><f>_xlfn.IMAGE("https://example.com/lacak.png")</f></c><c r="B1" t="inlineStr"><is><t>&lt;img src=x onerror=document.title=1&gt;</t></is></c></row>') });
  await expect(page.getByRole('tab').first()).toBeVisible({ timeout: 30000 }); await page.waitForTimeout(2000);
  expect(out).toEqual([]); await expect(page).toHaveTitle(/Simplify Excel/);
});

test('file 10.000 baris x 20 kolom', async ({ app, page }) => {
  const rows = Array.from({ length: 10000 }, (_, r) => `<row r="${r + 1}">${Array.from({ length: 20 }, (_, c) => { const ref = String.fromCharCode(65 + c) + (r + 1); return r ? (c ? `<c r="${ref}"><v>${(r * 37 + c * 11) % 1000}</v></c>` : `<c r="${ref}" t="inlineStr"><is><t>Cabang ${r % 12}</t></is></c>`) : `<c r="${ref}" t="inlineStr"><is><t>Kolom ${c + 1}</t></is></c>`; }).join('')}</row>`).join('');
  await page.goto('/'); await page.waitForTimeout(1500);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Pilih file' }).click()]);
  const buffer = book(rows), t = Date.now(); await chooser.setFiles({ name: 'besar.xlsx', mimeType: '', buffer }); await expect(page.getByRole('tab').first()).toBeVisible({ timeout: 60000 });
  const took = Date.now() - t; console.log(`10.000 x 20 tampil dalam ${took} ms`); expect(took).toBeLessThan(3000);
  await app.task('Hitung dengan syarat', 'Total per kelompok'); await app.pick(/^Kolom yang dijumlahkan/, /^Kolom 3 /); await app.pick(/^Kolom kelompok/, /^Kolom 1 /); await app.preview('Preview di');
});
