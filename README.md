# Simplify Excel

Olah file Excel tanpa hafal rumus. Masukkan file, pilih mau ngapain, isi form pendek, lihat hasilnya di grid, lalu download. Hasilnya rumus Excel asli. Semua proses jalan di browser, file tidak dikirim ke mana pun.

Simplify Excel tidak berafiliasi dengan Microsoft.

## Menjalankan

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev
```

| Perintah | Guna |
|---|---|
| `npm run typecheck` | Cek tipe |
| `npm test` | Tes unit, termasuk contoh tiap fungsi lewat mesin hitung |
| `npm run build` | Bangun ke `dist/` |
| `npm run test:e2e` | Tes alur di browser. Sekali di awal: `npx playwright install chromium` |

## Memasang di hosting

Isinya situs statis: perintah build `npm run build`, folder `dist`. Header keamanan sudah disiapkan di `vercel.json` (Vercel) dan `public/_headers` (Netlify, Cloudflare Pages). CSP utama disisipkan ke HTML saat build, dan menutup semua sambungan ke luar.

## Menambah aksi

Satu aksi satu file di `src/actions/<kategori>/`, tesnya di sebelahnya. Form, pencarian, preview, dan penjelasan terbentuk dari definisi itu. Fungsi Excel mentah satu baris per fungsi di `src/functions/data/`.

## Dokumen

Alur dan batasan di `docs/PRD.md`, cara kerja di `docs/ARCHITECTURE.md`, standar preview di `docs/FIDELITY.md`, status dan hal yang belum bisa di `PROGRESS.md`.
