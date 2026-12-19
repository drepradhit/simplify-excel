# Progress

Terakhir diperbarui: 17 Desember 2026

## Status

| Fase | Status |
|---|---|
| 0. Fondasi (baca, tampil, download) | Selesai, kecuali dibuka di Excel asli |
| 1. Logo dan kerangka UI | Selesai |
| 2. Lima aksi pertama dari awal sampai download | Selesai |
| 3. Preview semirip Excel | Selesai, kecuali pembandingan dengan Excel asli |
| 4. Semua aksi siap pakai | Selesai: 110 aksi |
| 5. Semua fungsi Excel | Selesai: 496 fungsi didukung, 31 tampil dengan alasannya |
| 6. Rapikan | Selesai, kecuali dipasang ke hosting (belum ada izin publikasi) |

## Keputusan

| Keputusan | Alasan |
|---|---|
| Titik "Berhenti" di roadmap dilewati | Permintaan user, 17 Desember 2026: selesaikan tanpa berhenti dan tanpa bertanya |
| Logo: satu sel bercelah `=` yang terbaca S, dengan kotak pegangan sel di pojok | Logo lama ditolak user 17 Desember 2026. Bentuk baru dipilih Claude, alasannya di `docs/LOGO.md` |
| Layar awal cuma berisi area pilih file; panel dan grid muncul setelah file masuk | Diminta user 17 Desember 2026, menggantikan susunan lama |
| Layar awal cuma satu kotak file di tengah, tanpa contoh hasil dan bidang hijau | Bidang hijaunya diminta dihapus user 17 Desember 2026 |
| Saran dibuat dari aturan nama dan isi kolom (`src/actions/suggest.ts`), bukan AI | Isi file tidak boleh dikirim ke server |
| Setelah Batalkan atau Ulangi, preview tidak dipasang lagi | Hasilnya muncul di tempat yang sama, jadi terlihat seperti tidak jadi dibatalkan |
| Undo dan redo bawaan Univer dialihkan ke riwayat aplikasi lewat `BeforeUndo` dan `BeforeRedo` | Riwayat Univer tidak tahu hasil Terapkan. `BeforeCommandExecute` tidak pernah terkirim untuk keduanya |
| Blok sel di grid dipakai sebagai yang dihitung untuk 10 aksi berhasil angka, sel kosong di ujungnya jadi tempat hasil | Diminta user. Sebelumnya hanya klik judul kolom yang dibaca |
| Logo jadi satu-satunya pengecualian aturan hijau; item terpilih di menu pakai abu-abu dan centang | Disetujui user |
| Konverter sendiri, bukan `@zwight/luckyexcel` | Di fixture: luckyexcel crash di file bergrafik, kolom 30,71 jadi 244px (Excel 215px), shrink to fit dan catatan hilang |
| Parser XML buatan sendiri (`src/xlsx/xml.ts`) | DOMParser tidak ada di Web Worker; sheetData dibaca streaming, sisanya sebagai pohon kecil |
| Filter, tabel, dan grafik digambar sendiri, plugin filter/table Univer tidak dipakai | Menyaring di grid tidak ikut ke file hasil, jadi tombolnya hanya tampilan |
| Font pengganti Arimo, Tinos, Cousine | Desain yang sama dengan Liberation Sans, Serif, Mono, tersedia sebagai paket npm |
| File `.xlsm` diunduh sebagai `.xlsm` | ARCHITECTURE aturan 11 mengalahkan nama di PRD |
| CSV dibuatkan paket xlsx minimal | CSV tidak punya paket asli untuk disalin |
| ExcelJS hanya dipakai di fixture dan tes | Penulis independen dari kode aplikasi; tidak masuk bundle |
| Format tanggal bawaan (id 14) tampil `dd/mm/yyyy` | Excel mengikuti regional Windows; targetnya pemakai Indonesia |
| Di atas 20.000 baris, hasil di grid dihitung aplikasi, bukan mesin Univer | Mesinnya butuh sampai 23 detik per kolom. File hasil tetap berisi rumus, dan tes memastikan nilainya sama dengan hasil mesin |
| Satu `styles.css`, bukan CSS Modules | Layar cuma satu; token tetap dari DESIGN.md |

## Diukur di komputer ini (Chromium, file buatan tanpa banyak gaya)

| Hal | Hasil |
|---|---|
| 10.000 baris x 20 kolom sampai tampil | 0,9 detik (target di bawah 3 detik) |
| 100.000 baris x 10 kolom sampai tampil | sekitar 2 detik, bisa digulir |
| Preview aksi di 100.000 baris | 1 sampai 10 detik, layar sempat tidak merespons sampai sekitar 8 detik di aksi berhasil dua kolom |
| Download 100.000 baris | 2,4 detik |

## Beda dari Excel di preview (file hasilnya tetap utuh)

- Border ganda tergambar sebagai satu garis.
- Isi warna gradasi jadi satu warna. Warna tautan sedikit berbeda.
- Gambar yang dipotong (crop) di Excel tampil utuh.
- Tinggi baris yang tidak tertulis di file hanya perkiraan.
- Nama bulan mengikuti bahasa file, bukan regional Windows.
- Teks di grafik memakai Arial atau penggantinya.
- Grafik 3D, SmartArt, dan sejenisnya hanya berupa kotak keterangan.

## Cacat di mesin Univer 1.6.3

- `WORKDAY.INTL` dan `FILTERXML` salah kalau isiannya satu sel. Diperbaiki di `src/grid/engine-fixes.ts`; cek lagi waktu versi Univer naik.
- `FILTERXML` hanya mengenal pola `//nama`.
- `GROUPBY` gagal kalau fungsi penjumlahnya berupa `LAMBDA`.

## Belum bisa

- File yang terbuka cuma ada di memori tab. Muat ulang atau keluar dari web-nya tetap menutup file; kalau ada perubahan yang belum di-download, browser memberi peringatan.
- Saran memakai aturan judul kolom (Indonesia dan sebagian Inggris), lalu isi kolom kalau judulnya asing. Sudah dites di 17 susunan tabel kantor karangan, belum di file kantor asli. Judul singkatan sendiri bisa menghasilkan saran yang umum saja, dan satu kolom angka yang dipilih belum tentu yang paling penting.
- Blok terpisah (Cmd/Ctrl+klik beberapa tempat): hanya blok terakhir yang dihitung.
- Blok beberapa baris sekaligus menghasilkan satu angka untuk seluruh blok, bukan satu angka per baris.
- **Belum pernah dibuka di Excel asli.** Excel tidak ada di komputer ini, dan LibreOffice tidak diizinkan jalan. File hasil hanya diperiksa lewat ExcelJS dan pembandingan isi ZIP.
- 31 fungsi terbatas (kubus data, harga saham, terjemahan, dan sejenisnya) butuh layanan atau koneksi yang tidak ada di browser.
- Nilai acuan tes fungsi ditulis dari ingatan tentang contoh Microsoft atau dihitung sendiri, tidak disalin langsung dari halamannya. Daftar nama fungsi dicocokkan kata per kata hanya untuk A sampai LET.
- Tidak bisa dibuka tanpa internet: halaman, font, dan sebagian kode diambil dari server saat dipakai. File user tetap tidak dikirim.

## Perlu dicek user

1. Buka beberapa file hasil di Excel asli, pastikan tidak ada pesan "We found a problem with some content".
2. Taruh screenshot Excel dari fixture di `fixtures/reference/` supaya preview bisa dibandingkan.
3. Coba satu file kantor beneran yang isinya rumit.
