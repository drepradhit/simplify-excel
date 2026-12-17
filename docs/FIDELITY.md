# Preview semirip Excel

## Target

Orang yang buka file di Excel lalu di sini harus merasa lihat file yang sama: isi, posisi, ukuran, warna, border, dan format angka.

Batas jujurnya: browser bukan Excel. Font yang nggak ada di perangkat, grafik, dan SmartArt nggak bisa dijamin identik per piksel. Karena itu ada dua standar:

- **File hasil download:** semua yang nggak diubah user harus tetap utuh. Ini wajib 100%.
- **Preview:** lulus checklist di bawah, dan apa pun yang nggak bisa tampil diberi tahu ke user.

## Checklist preview

Tanda centang berarti sudah diperiksa di fixture lewat screenshot dan tes, **belum** dibandingkan dengan Excel asli. Perbedaan yang diketahui ada di `PROGRESS.md`.

**Wajib sama**
- [x] Nilai sel sesuai format: ribuan, desimal, persen, Rupiah, akuntansi, tanggal, format custom dengan warna dan kondisi
- [x] Jenis, ukuran, warna font, tebal, miring, garis bawah, coret, rich text
- [x] Warna latar, termasuk warna tema dengan tint
- [ ] Border semua gaya, termasuk diagonal (semua tampil, tapi garis ganda tergambar sebagai satu garis)
- [x] Rata kiri/tengah/kanan, atas/tengah/bawah, wrap, indent, rotasi, shrink to fit
- [x] Teks panjang meluber ke sel kosong di sebelahnya
- [x] Angka yang nggak muat jadi `####`
- [ ] Lebar kolom dan tinggi baris, selisih maksimal 1px pada zoom 100% (lebar kolom cocok dengan rumus Excel; tinggi baris yang tidak tertulis di file hanya perkiraan)
- [x] Merged cell
- [x] Baris, kolom, dan sheet tersembunyi
- [x] Freeze pane
- [x] Garis grid tampil atau nggak sesuai setelan file
- [x] Urutan, nama, dan warna tab sheet
- [x] Conditional formatting: aturan sel, color scale, data bar, icon set
- [x] Filter, table style dengan baris selang-seling
- [x] Dropdown data validation, hyperlink, catatan
- [x] Gambar: posisi dan ukuran

**Tampil sebisanya**
- [x] Grafik umum (kolom, batang, garis, pai, area, scatter): gambar ulang dari XML, posisi dan data benar
- [x] Bentuk sederhana dan text box
- [x] Sparkline

**Cukup penanda**
SmartArt, WordArt, grafik 3D, kontrol formulir, slicer, objek OLE. Tampilkan kotak di posisi dan ukuran aslinya, isinya: "Grafik 3D. Tidak tampil di sini, tetap ada di file hasil."

## Font

1. Coba font asli lewat `local()`. Banyak perangkat yang punya Excel juga punya fontnya.
2. Calibri nggak ada: pakai Carlito (OFL, lebar hurufnya sama dengan Calibri).
3. Arial, Times New Roman, dan Courier New nggak ada: Liberation Sans, Serif, Mono.
4. Aptos dan font lain nggak ada: fallback terdekat, dan catat di info file.

Jangan menaruh file font Microsoft di repo.

## Info file

Satu baris kecil di status bar kalau ada yang beda: "2 hal tampil berbeda dari Excel". Diklik, muncul daftarnya: elemen, sheet, posisi. Kalau semuanya aman, jangan tampilkan apa-apa.

## Cara ngetes

1. Bikin fixture di `fixtures/` yang nutup tiap poin checklist. Satu fixture fokus ke satu hal, plus 3 file campuran yang mirip file kantor beneran (slip gaji, stok barang, rekap nilai).
2. Minta user naruh screenshot dari Excel asli di `fixtures/reference/` dengan nama yang sama. LibreOffice boleh jadi pembanding sementara, tapi bukan patokan akhir.
3. Playwright ambil screenshot grid di ukuran dan zoom yang sama, lalu bandingkan berdampingan. Lihat gambarnya, jangan cuma baca angka selisih.
4. Tes jalur export untuk semua fixture:
   - Buka lalu download tanpa perubahan: setiap bagian di dalam ZIP harus identik byte per byte dengan aslinya.
   - Terapkan satu aksi: hanya bagian yang memang disentuh yang berubah. Cetak daftar bagian yang berubah dan cek.
   - Buka file hasil di Excel. Nggak boleh ada pesan "We found a problem with some content". Minta user ngecek ini di akhir fase, karena kamu nggak bisa jalanin Excel.
