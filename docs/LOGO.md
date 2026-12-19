# Brief logo: Simplify Excel

## Yang harus disampaikan

Nama produknya "Simplify Excel": hal yang rumit di spreadsheet jadi sederhana. Orang harus bisa nangkap ide **"dari ruwet jadi ringkas"** dari bentuknya, dan tahu ini urusan tabel.

## Arah ide

Gambar tiga konsep yang idenya beda, bukan satu ide dengan tiga variasi. Titik mulai yang boleh dipakai atau diganti kalau nemu yang lebih kuat:

1. **Sel yang menyatu.** Beberapa sel kecil bergabung jadi satu sel besar, seperti merge cell. Banyak jadi satu.
2. **Rumus yang diringkas.** Tanda kurung bertumpuk khas rumus Excel, `((( )))`, menyusut jadi satu bentuk bersih.
3. **Huruf S dari jalur sel.** Huruf S terbentuk dari langkah antar sel di grid, dibaca sebagai alur yang beres.

## Syarat

- Terbaca di 16px sebagai favicon. Kalau detailnya hilang di ukuran itu, sederhanakan bentuknya.
- Jalan dalam satu warna, di atas putih maupun di atas hijau.
- Warna: `#107C41` dan maksimal satu hijau lagi, `#0B5C30`. Warna datar.
- Digambar di grid 24×24 atau 32×32, sudut dan tebal konsisten, koordinat rapi.
- SVG ditulis tangan: path seperlunya, tanpa `filter`, tanpa gradien, tanpa raster.
- Wordmark "Simplify Excel" pakai IBM Plex Sans 600 yang jarak hurufnya disetel manual, lalu diubah jadi path.

## Yang dilarang

- Apa pun yang mirip logo Microsoft Excel: huruf X di kotak hijau, buku terbuka, lembar bertumpuk dengan X. Ini merek orang lain.
- Klise: petir, sparkle, tongkat sihir, otak, roket, centang di lingkaran, panah naik, grafik batang, huruf di kotak membulat bergradien.
- Ikon tabel 3×3 polos. Itu ikon "tabel", bukan logo.

## Proses

1. Tulis satu kalimat ide untuk tiap konsep sebelum menggambar.
2. Render ketiganya dalam satu halaman HTML lokal (`logo/preview.html`): ukuran 16, 24, 32, 64, 256px, versi satu warna, dan versi di dalam header app.
3. Ambil screenshot, lihat sendiri, perbaiki yang berat sebelah atau mampet di ukuran kecil.
4. Uji: tutup wordmark-nya. Kalau logonya bisa dipakai app apa pun, idenya belum cukup khusus. Ulangi.
5. Kasih lihat ke user, sebut rekomendasimu dan alasannya, lalu tunggu user milih.

## File akhir

`public/logo-mark.svg`, `public/logo-full.svg`, `public/logo-mono.svg`, `public/favicon.svg`, `public/favicon.ico` (16, 32), `public/apple-touch-icon.png` (180).

## Yang dipakai

Satu sel dengan dua celah: celahnya membentuk tanda `=`, awal semua rumus, dan sisanya terbaca sebagai S. Ujungnya kotak kecil seperti pegangan sel aktif di Excel. Warna `#107C41`, kotak kecilnya `#0B5C30`.
