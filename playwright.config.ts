import { defineConfig } from '@playwright/test';

// Yang dites hasil build, bukan server dev, supaya pemecahan bundle dan CSP ikut teruji
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60000,
  fullyParallel: true,
  use: { baseURL: 'http://localhost:4199', locale: 'id-ID', viewport: { width: 1280, height: 800 }, acceptDownloads: true },
  webServer: { command: 'npm run build && npx vite preview --port 4199 --strictPort', url: 'http://localhost:4199', reuseExistingServer: false, timeout: 120000 },
});
