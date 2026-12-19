# PRD: Simplify Excel

## Masalah

Banyak orang kerja pakai Excel tapi nggak hafal rumus. Mereka tahu mau apa ("total penjualan per cabang"), tapi nggak tahu itu `SUMIF`, dan nyangkut di sintaks.

## Pengguna

Semua orang yang punya file Excel dan buta rumus: mahasiswa, admin kantor, pemilik usaha, guru, HR, keuangan. Karena targetnya luas, menu disusun berdasarkan **pekerjaan yang mau dilakukan**, bukan berdasarkan profesi.

## Alur utama

1. User buka web. Layar awal cuma berisi judul singkat, tombol **Pilih file**, dan area tarik file. Panel kiri dan grid muncul setelah file masuk. Tombol Kembali di browser menampilkan layar awal lagi tanpa menutup file; Maju atau "Kembali ke [nama file]" membukanya lagi.
2. User masukin `.xlsx`, `.xlsm`, atau `.csv`. Grid nampilin file itu semirip mungkin dengan Excel.
3. App nebak baris header dan batas tabel, lalu nunjukin tebakannya. User bisa koreksi.
4. Panel menyarankan pekerjaan yang cocok dari judul dan isi kolomnya, misalnya "Hitung nilai akhir dari Tugas, UTS, dan UAS". Kalau tidak ada yang pas, user pilih **Kategori**, lalu pilih **Mau ngapain**. Bisa juga ngetik di kolom cari, misalnya "umur", "diskon", "vlookup".
5. Form muncul sesuai aksi. Semua isian berupa kalimat dengan dropdown nama kolom, contohnya: "Jumlahkan [Total Harga] untuk tiap [Cabang]".
6. Preview langsung muncul di grid, sel hasil ditandai. File belum berubah.
7. User klik **Terapkan**. Bisa lanjut aksi lain, dan bisa **Batalkan** / **Ulangi**.
8. User klik **Download**. File asli plus hasilnya, namanya `<nama asli> - hasil.xlsx`.

## Fitur wajib

### Aksi
- **Lapis 1, aksi siap pakai:** pekerjaan umum dalam bahasa sehari-hari. Daftarnya di `FORMULAS.md` bagian A.
- **Lapis 2, semua fungsi Excel:** semua fungsi yang didukung, formnya dibuat otomatis dari metadata parameter. Daftarnya di `FORMULAS.md` bagian B.
- Pencarian ngerti bahasa sehari-hari, nama fungsi, dan salah ketik ringan.
- Hasil bisa ditaruh di: kolom baru (default untuk hasil per baris), satu sel pilihan, atau sheet baru (default untuk rekap, saring, urut, hapus duplikat).

### Penjelasan rumus
- Setelah preview ada bagian "Rumus yang dipakai" yang bisa dibuka. Isinya rumus dan satu kalimat penjelasan.
- Tombol salin rumus, dengan pilihan pemisah `;` atau `,`. Excel dengan setelan regional Indonesia memakai `;`.

### Kompatibilitas
- Pilihan "Excel yang dipakai": 365/2021 ke atas, atau versi lama.
- Default: versi lama. Pakai rumus yang jalan di Excel 2016 kalau ada (`INDEX`/`MATCH`, bukan `XLOOKUP`).
- Aksi yang cuma bisa pakai fungsi baru harus kasih tahu sebelum diterapkan.

### Grid
- Pindah sheet, scroll, zoom, pilih sel, lihat isi dan rumus sel, ubah lebar kolom.
- User bisa klik sel atau kolom di grid buat ngisi form.
- Edit isi sel: boleh, dan ikut ke file hasil.

### Data dari dua tabel
Aksi cari dan cocokkan bisa ambil tabel kedua dari sheet lain di file yang sama, atau dari file kedua. Kalau dari file kedua, tabel itu disalin dulu jadi sheet baru supaya rumusnya nggak bergantung ke file luar.

## Kasus yang harus ditangani

| Kasus | Yang dilakukan app |
|---|---|
| Header bukan di baris 1 | Tebak, kasih pilihan koreksi |
| Merged cell di area tabel | Tetap tampil. Kalau mengganggu aksi, jelasin dan tawarin isi ulang nilainya di sheet baru |
| Angka tersimpan sebagai teks | Deteksi, tawarin "Ubah jadi angka" sebelum hitung |
| Format `1.234.567,89` dan `1,234,567.89` | Deteksi per kolom. Kalau ambigu, tanya |
| Tanggal berupa teks, `03/04/2026` ambigu | Tanya: 3 April atau 4 Maret |
| Nama kolom kosong atau kembar | Tampilkan dengan huruf kolom: "Harga (kolom D)" |
| Ada baris total di bawah | Deteksi, keluarkan dari rentang, kasih tahu user |
| File berpassword atau rusak | Pesan jelas dan cara ngatasinya |
| `.xls` lama | Minta disimpan ulang sebagai `.xlsx`, kasih langkahnya |
| File besar | Proses di Web Worker, progress terlihat, UI nggak macet |
| Nilai nggak ketemu saat mencocokkan | Isi "Tidak ditemukan" (bisa diganti), tampilkan jumlahnya |

## Target terukur

- File 10.000 baris × 20 kolom: tampil di bawah 3 detik di laptop biasa.
- File 100.000 baris: tetap bisa dibuka dan di-scroll.
- Orang yang belum pernah pakai bisa bikin "total per kelompok" tanpa bantuan.

## Di luar cakupan

Landing page, akun, simpan di cloud, kolaborasi, AI chat, bikin grafik baru, menjalankan macro, dark mode.

## Nama dan merek

Nama tampil: **Simplify Excel**. "Excel" adalah merek Microsoft, jadi jangan pakai logo atau ikon Microsoft, dan taruh satu kalimat di menu info kecil di header: "Simplify Excel tidak berafiliasi dengan Microsoft." Simpan nama app di satu konstanta supaya gampang diganti.
