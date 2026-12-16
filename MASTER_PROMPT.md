# Master Prompt

## Langkah

1. Taruh semua file di folder proyek, struktur foldernya jangan diubah.
2. Jalankan perintah pasang di `docs/SKILLS.md`.
3. Buka Claude Code di folder itu, lalu tempel **Prompt 1**.
4. Tiap buka sesi baru, tempel **Prompt 2**.

## Prompt 1: mulai

```text
Kamu akan membangun "Simplify Excel", web tool buat orang yang nggak bisa rumus Excel. User masukin file Excel, pilih kategori, pilih mau ngapain dari dropdown, isi form berupa kalimat, lihat hasilnya di preview yang semirip mungkin dengan Excel, lalu download. Semua jalan di browser, tanpa backend.

Baca dulu sampai habis: CLAUDE.md, lalu docs/PRD.md, docs/ARCHITECTURE.md, docs/FIDELITY.md, docs/DESIGN.md, docs/LOGO.md, docs/FORMULAS.md, docs/SKILLS.md, docs/ROADMAP.md. File-file itu spesifikasinya. Kalau ada dua aturan yang bertentangan, tanya saya.

PERSIAPAN
1. Cek skill find-skills, antislop, unslop, dan MCP codebase-memory sudah aktif. Sebutkan mana yang aktif dan mana yang nggak. Kalau ada yang belum, kasih perintah pasangnya dari docs/SKILLS.md dan tunggu saya.
2. Pakai find-skills buat nyari skill yang cocok untuk: OOXML/xlsx, React, Playwright, aksesibilitas, dan logo SVG. Kasih daftar pendek dengan alasannya, tunggu izin saya sebelum memasang.
3. Pakai antislop dalam mode "during" untuk seluruh proyek ini.
4. Jalankan git init dan bikin PROGRESS.md.

CARA KERJA
- Ikuti docs/ROADMAP.md dari Fase 0 berurutan. Jangan bikin UI sebelum Fase 0 lulus.
- Berhenti dan tunggu saya hanya di titik yang ditandai "Berhenti" di roadmap. Di luar itu, lanjut terus dan ambil keputusan sendiri, catat alasannya di PROGRESS.md.
- Setelah Fase 0, index repo dengan codebase-memory. Pakai itu buat nyari kode dan cek dampak sebelum ngubah sesuatu.
- Tiap fase: kerjakan, jalankan typecheck, tes, dan build, buka app di browser, ambil screenshot, lihat screenshot-nya, perbaiki yang kurang, commit.

HAL YANG PALING PENTING
- Preview harus semirip mungkin dengan Excel. Kerjakan checklist docs/FIDELITY.md satu per satu dan laporkan jujur mana yang belum sama.
- File hasil nggak boleh ngilangin apa pun dari file asli. Ubah XML-nya langsung di salinan paket asli, jangan simpan ulang lewat library.
- Semua fungsi di docs/FORMULAS.md harus punya tempat di menu. Yang nggak bisa dijalankan di browser tetap muncul dengan alasannya.
- URL / langsung layar kerja. Nggak ada landing page.
- UI minimalis, light mode, hijau Excel, sesuai docs/DESIGN.md. Nggak boleh kelihatan seperti template AI.
- Logo dibuat khusus sesuai docs/LOGO.md: tiga konsep yang idenya beda, dirender dan dilihat di ukuran kecil, lalu saya yang milih. Nggak boleh generik dan nggak boleh mirip logo Microsoft Excel.

Jangan bilang sesuatu selesai kalau belum dites. Jangan pakai data palsu, tombol kosong, atau TODO tersembunyi. Kalau ada yang nggak bisa dibuat, bilang langsung dan kasih pilihan.

Mulai dari PERSIAPAN.
```

## Prompt 2: lanjut di sesi baru

```text
Lanjutkan Simplify Excel. Baca CLAUDE.md dan PROGRESS.md, cek git log dan git status, lalu pakai codebase-memory buat lihat kondisi kode. Jalankan tes dulu buat mastiin kondisi awalnya sehat. Sebutkan fase sekarang dan langkah berikutnya dalam 3 kalimat, lalu lanjut sesuai docs/ROADMAP.md. Pakai antislop mode "during".
```

## Prompt 3: kalau UI mulai kelihatan AI

```text
Ambil screenshot semua state di desktop dan mobile. Jalankan unslop mode polish dan audit antislop. Arah desain tetap docs/DESIGN.md: jangan ganti palet, font, atau layout, dan jangan tambah hero atau ilustrasi. Kasih daftar temuan bernomor, perbaiki semuanya, lalu tunjukkan before dan after.
```

## Prompt 4: kalau preview beda dari Excel

```text
Preview file ini beda dari Excel: [nama file di fixtures/]. Screenshot Excel aslinya ada di fixtures/reference/[nama]. Bandingkan berdampingan dengan grid kita, sebutkan semua bedanya, cari penyebabnya di XML dan konverter, perbaiki penyebabnya, lalu tambah tes biar nggak balik lagi. Jangan bikin perbaikan khusus untuk satu file ini saja.
```
