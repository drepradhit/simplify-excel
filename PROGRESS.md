# Progress

Terakhir diperbarui: 17 Desember 2026

## Status

Persiapan selesai, kecuali pemasangan skill tambahan yang menunggu izin user. Fase 0 belum dimulai. Belum ada kode.

## Persiapan

- [x] Semua dokumen di `docs/` dibaca
- [x] find-skills, antislop 4.0.2, unslop, dan MCP codebase-memory aktif
- [x] antislop dipakai dalam mode during untuk seluruh proyek
- [x] `git init`, branch `main`
- [ ] Skill tambahan: menunggu izin user
- [ ] Index codebase-memory: dijalankan setelah Fase 0

## Fakta yang sudah dicek (17 Desember 2026)

- npm: `@univerjs/presets`, `preset-sheets-core`, `preset-sheets-drawing`, `engine-formula` ada di 1.6.3, Apache-2.0
- npm: `@zwight/luckyexcel` 1.1.6, MIT, terakhir diubah Juni 2025. `fflate` 0.8.4, MIT
- Excel dan LibreOffice tidak ditemukan di `/Applications` komputer ini. Cek file hasil di Excel harus dilakukan user.

## Keputusan

| Keputusan | Alasan |
|---|---|
| File `.xlsm` diunduh sebagai `<nama asli> - hasil.xlsm` | PRD menulis `.xlsx`, tapi ARCHITECTURE aturan 11 mewajibkan `.xlsm` tetap `.xlsm` |
| Masukan CSV diekspor lewat paket `.xlsx` minimal yang ditulis sendiri | CSV tidak punya paket asli untuk disalin |
| Fase 0 memakai halaman uji polos | Grid harus terlihat di browser, sedangkan UI baru boleh dibuat di Fase 1 |

## Menunggu jawaban user

1. Izin memasang skill tambahan.
2. `DESIGN.md` membatasi hijau di empat tempat, tapi logo di header juga hijau (`LOGO.md`) dan token `--accent-soft` disebut untuk "item terpilih". Apakah keduanya pengecualian?

## Belum bisa

Belum ada.
