# Simplify Excel

Web tool buat orang yang nggak bisa rumus Excel. User buka web, masukin file, pilih kategori, pilih mau ngapain, isi form pendek, lihat hasil di grid, download. Semua proses jalan di browser.

## Baca sebelum kerja

| File | Isi | Kapan dibaca |
|---|---|---|
| `docs/PRD.md` | Alur, fitur, batasan | Selalu |
| `docs/ARCHITECTURE.md` | Stack, aliran data, aturan tulis file | Sebelum nulis kode apa pun |
| `docs/FIDELITY.md` | Standar preview dan cara ngetesnya | Sebelum nyentuh import, grid, export |
| `docs/DESIGN.md` | Layout, token warna, copy | Sebelum nyentuh UI |
| `docs/LOGO.md` | Brief logo | Waktu bikin logo |
| `docs/FORMULAS.md` | Katalog aksi dan semua fungsi | Waktu bikin aksi |
| `docs/ROADMAP.md` | Fase dan syarat lulus | Awal dan akhir tiap fase |
| `PROGRESS.md` | Status terakhir (kamu yang bikin dan update) | Awal tiap sesi |

## Aturan yang nggak boleh dilanggar

1. File user nggak pernah dikirim ke server. Nggak ada backend, nggak ada analytics yang baca isi file.
2. File asli nggak pernah ditulis ulang lewat library. Export = salin paket `.xlsx` asli, lalu ubah hanya bagian XML yang perlu. Detail di `docs/ARCHITECTURE.md`.
3. Data asli user nggak ditimpa. Hasil masuk ke kolom kosong atau sheet baru, kecuali user milih "timpa" sendiri.
4. Hasil di file download berupa rumus Excel asli, bukan angka mati, selama aksinya punya rumus.
5. Jangan klaim "sama persis" di UI. Kalau ada elemen yang nggak bisa ditampilkan, bilang ke user elemen apa dan di sheet mana.
6. Jangan pakai HyperFormula (versi 4 lisensinya proprietary) atau paket `@univerjs-pro/*` (komersial).
7. Nggak ada landing page, hero, testimoni, pricing, login, atau halaman marketing. URL `/` langsung tools-nya.
8. Light mode saja.
9. Kalau skill bertentangan dengan `docs/DESIGN.md`, yang menang `docs/DESIGN.md`.

## Cara kerja

- Pakai codebase-memory buat cari kode dan cek dampak perubahan, sebelum baca file satu-satu.
- Satu aksi = satu file di `src/actions/<kategori>/`, plus tes di sebelahnya.
- Sebelum bilang selesai: `npm run typecheck`, `npm test`, `npm run build`, lalu buka app-nya di browser dan ambil screenshot.
- Kalau tes gagal, perbaiki kodenya. Jangan longgarin tes biar lulus.
- Kalau sesuatu nggak bisa dibuat, tulis di `PROGRESS.md` bagian "Belum bisa" dan bilang ke user. Jangan diam-diam diganti dengan data palsu atau tombol kosong.
- Bahasa UI: Indonesia. Bahasa kode dan nama variabel: Inggris.
