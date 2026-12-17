import { test as base, expect, type Page } from '@playwright/test';
import ExcelJS from 'exceljs';
import { unzipSync } from 'fflate';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export { expect };
export const fixture = (name: string) => resolve('fixtures', name);

export class App {
  constructor(readonly page: Page) {}
  async open(file: string | { name: string; mimeType: string; buffer: Buffer }) {
    await this.page.goto('/');
    const [chooser] = await Promise.all([this.page.waitForEvent('filechooser'), this.page.getByRole('button', { name: 'Pilih file' }).click()]);
    await chooser.setFiles(typeof file === 'string' ? fixture(file) : file);
    await expect(this.page.getByRole('tab').first()).toBeVisible({ timeout: 30000 });
  }
  async task(category: string, label: string, fn?: string) {
    await this.page.getByRole('button', { name: /^Kategori/ }).click();
    await this.page.getByRole('option', { name: category, exact: true }).click();
    await this.page.getByRole('button', { name: /^Mau ngapain/ }).click();
    await this.page.getByRole('option', { name: fn ? `${label} ${fn}` : label, exact: !fn }).click();
    await expect(this.page.getByRole('heading', { level: 1, name: label })).toBeVisible();
  }
  async pick(field: string | RegExp, ...options: (string | RegExp)[]) {
    await this.page.getByRole('button', { name: field }).click();
    for (const o of options) await this.page.getByRole('option', { name: o }).click();
    await this.page.keyboard.press('Escape');
  }
  async preview(text: string | RegExp) { await expect(this.page.locator('.result')).toContainText(text); }
  async apply() { await this.page.getByRole('button', { name: 'Terapkan' }).click(); await expect(this.page.locator('.applied')).toBeVisible(); }
  async download() {
    const [d] = await Promise.all([this.page.waitForEvent('download'), this.page.getByRole('button', { name: 'Download' }).click()]);
    const bytes = readFileSync(await d.path()), book = new ExcelJS.Workbook();
    await book.xlsx.load(bytes as never);
    return { name: d.suggestedFilename(), bytes, book };
  }
}

/** Gagal kalau halaman menulis error ke konsol atau mengirim permintaan ke luar alamatnya sendiri. */
export const test = base.extend<{ app: App }>({
  app: async ({ page }, use) => {
    const bad: string[] = [];
    page.on('pageerror', (e) => bad.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && bad.push(m.text()));
    page.on('request', (r) => { if (!/^(http:\/\/localhost:4199\/|blob:|data:)/.test(r.url()) || r.method() !== 'GET') bad.push(`${r.method()} ${r.url()}`); });
    await use(new App(page));
    expect(bad).toEqual([]);
  },
});

/** Nama bagian paket yang isinya berbeda dari file asli. */
export function changedParts(original: string, result: Uint8Array): string[] {
  const a = unzipSync(readFileSync(fixture(original))), b = unzipSync(result);
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !a[k] || !b[k] || !Buffer.from(a[k]).equals(Buffer.from(b[k]))).sort();
}
export const cell = (book: ExcelJS.Workbook, sheet: string, ref: string) => { const v = book.getWorksheet(sheet)!.getCell(ref).value as any; return { f: v?.formula as string | undefined, v: v && typeof v === 'object' && 'result' in v ? v.result : v }; };
