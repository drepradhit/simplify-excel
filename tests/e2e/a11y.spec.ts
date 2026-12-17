import { expect, test } from './app';

test('alur lengkap hanya dengan papan ketik', async ({ app, page }) => {
  await app.open('stok-barang.xlsx');
  const tabTo = async (name: RegExp) => { for (let i = 0; i < 40; i++) { const t = await page.evaluate(() => { const e = document.activeElement as HTMLElement; return (e.getAttribute('aria-label') ?? '') + ' ' + e.innerText; }); if (name.test(t)) return; await page.keyboard.press('Tab'); } throw new Error(`Tab tidak pernah sampai ke ${name}`); };
  await page.getByRole('combobox', { name: /Cari pekerjaan/ }).focus(); await page.keyboard.type('total per kelompok'); await page.keyboard.press('Enter');
  await app.preview('Total per Cabang');
  await tabTo(/^Kolom kelompok/); const ring = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle); expect(ring).toBe('solid');
  await page.keyboard.press('Enter'); await expect(page.getByRole('listbox')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.getByRole('listbox')).toHaveCount(0);
  await tabTo(/^Kolom kelompok/); await page.keyboard.press('Enter'); await page.keyboard.type('kode'); await page.keyboard.press('Enter'); await app.preview('Total per Kode');
  await tabTo(/^\s*Terapkan/); await page.keyboard.press('Enter'); await expect(page.locator('.applied')).toBeVisible();
});

for (const width of [360, 768, 1280]) test(`kontrol punya nama, teks cukup kontras, tidak ada yang meluber di ${width}px`, async ({ app, page }) => {
  await page.setViewportSize({ width, height: 780 }); const audit = async () => { await page.waitForTimeout(200); return page.evaluate(() => {
    const out: string[] = [], lum = (c: number[]) => { const f = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0]! + 0.7152 * f[1]! + 0.0722 * f[2]!; };
    const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
    if (document.documentElement.scrollWidth > innerWidth) out.push(`halaman meluber ${document.documentElement.scrollWidth}`);
    for (const e of document.querySelectorAll<HTMLElement>('.app *')) {
      if (e.closest('.grid') || !e.checkVisibility({ visibilityProperty: true }) || e.closest('.sr-only, [aria-hidden=true]')) continue;
      const box = e.getBoundingClientRect(); if (!box.width) continue;
      if (e.matches('button, input, textarea, a, [role=option]')) {
        const id = e.id && document.querySelector(`label[for="${e.id}"]`); if (!(e.getAttribute('aria-label') || e.innerText?.trim() || e.closest('label') || id)) out.push(`tanpa nama: ${e.outerHTML.slice(0, 90)}`);
        if (innerWidth < 768 && e.matches('button, input, textarea') && !e.closest('.field') && box.height < 43.5) out.push(`target sentuh ${Math.round(box.height)}px: ${e.outerHTML.slice(0, 80)}`);
      }
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) || (e as HTMLButtonElement).disabled) continue;
      let p: HTMLElement | null = e, bg = [255, 255, 255]; while (p) { const c = rgb(getComputedStyle(p).backgroundColor); if (c.length === 3 || c[3]) { bg = c; break; } p = p.parentElement; }
      const a = lum(rgb(getComputedStyle(e).color)), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (ratio < 4.5) out.push(`kontras ${ratio.toFixed(2)}: ${e.textContent!.slice(0, 40)}`);
    }
    return [...new Set(out)];
  }); };
  await page.goto('/'); expect(await audit()).toEqual([]);
  await app.open('stok-barang.xlsx'); await app.task('Matematika', 'Bulatkan ke atas', 'ROUNDUP'); expect(await audit()).toEqual([]);
  await app.task('Hitung dengan syarat', 'Total per kelompok'); await app.preview('Total per Cabang'); await page.getByText('Rumus yang dipakai').click(); expect(await audit()).toEqual([]);
  await page.getByRole('button', { name: /^Kategori/ }).click(); expect(await audit()).toEqual([]); await page.keyboard.press('Escape');
  await app.apply(); expect(await audit()).toEqual([]);
});
