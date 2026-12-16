# Roadmap

Kerjakan berurutan. Fase baru mulai setelah syarat lulus fase sebelumnya terpenuhi. Update `PROGRESS.md` di akhir tiap fase.

## Fase 0: Uji pondasi
Bagian paling berisiko duluan, sebelum ada UI.
- Grid Univer tampil dengan file `.xlsx` beneran.
- Bandingkan dua opsi konverter, pilih satu.
- Patcher minimal: nulis satu `SUM` dan satu `XLOOKUP` ke salinan file.
- Fixture pertama, termasuk file yang punya grafik, gambar, dan conditional formatting.

**Lulus kalau:** download tanpa perubahan menghasilkan isi ZIP yang identik, dan file dengan rumus baru kebuka normal di Excel (user yang ngecek).
**Berhenti di sini.** Laporkan hasil checklist preview apa adanya dan minta user ngetes file hasilnya di Excel.

## Fase 1: Logo dan kerangka UI
- Tiga konsep logo sesuai `LOGO.md`. **Berhenti, tunggu user milih.**
- Layout, token, semua state, dropdown yang bisa dicari, kalimat isian.

**Lulus kalau:** screenshot desktop dan mobile sudah dilihat dan cocok dengan `DESIGN.md`, antislop dan unslop sudah dijalankan.

## Fase 2: Alur lengkap dengan 5 aksi
Total per kelompok, ambil data dari tabel lain, hapus duplikat, label otomatis, gabung kolom.
- Deteksi header, tipe kolom, angka sebagai teks, tanggal ambigu.
- Preview, terapkan, batalkan, download, penjelasan rumus.

**Lulus kalau:** tes Playwright jalanin alur dari buka file sampai download untuk kelima aksi. **Berhenti, minta user nyoba dengan file sendiri.**

## Fase 3: Preview lengkap
Selesaikan checklist `FIDELITY.md`: conditional formatting, table style, gambar, grafik umum, penanda, font, info file.

**Lulus kalau:** semua poin "wajib sama" tercentang atau tercatat alasannya di `PROGRESS.md`.

## Fase 4: Semua aksi siap pakai
`FORMULAS.md` bagian A, per kategori. Tiap aksi punya minimal 3 tes: data normal, data berantakan, hasil kosong atau error.

## Fase 5: Semua fungsi Excel
`FORMULAS.md` bagian B. Form otomatis, teks Indonesia, tabel prefix, tanda versi Excel.

**Lulus kalau:** tiap fungsi berstatus didukung punya minimal satu tes dengan nilai acuan dari contoh di dokumentasi Microsoft, dan fungsi terbatas tampil dengan alasannya.

## Fase 6: Rapikan
File besar, aksesibilitas, mobile, pesan error, CSP, audit antislop dan unslop terakhir, README, deploy.
