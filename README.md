<p align="center">
  <img src="public/logo-full.svg" alt="Simplify Excel" width="280">
</p>

<p align="center">
  <b>Olah file Excel tanpa nulis rumus.</b><br>
  Masukkan file, pilih mau ngapain, lihat hasilnya, lalu download. Rumusnya dibuatkan dan ikut masuk ke filemu.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/aksi_siap_pakai-110-107C41" alt="110 aksi siap pakai">
  <img src="https://img.shields.io/badge/fungsi_Excel-496-107C41" alt="496 fungsi Excel">
  <img src="https://img.shields.io/badge/file_diproses-di_browser-0B5C30" alt="File diproses di browser">
  <img src="https://img.shields.io/badge/React-19-555" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-strict-555" alt="TypeScript strict">
</p>

<p align="center">
  <img src="docs/screenshots/hasil.png" alt="Nilai akhir berbobot sudah masuk ke kolom G, rumusnya tampil di baris rumus" width="900">
</p>

## Kenapa ada

Banyak orang tahu apa yang mau dihitung, tapi nggak hafal rumusnya. Mau nilai akhir dengan bobot 30, 30, 40? Total penjualan per cabang? Tandai tagihan yang lewat jatuh tempo? Di sini kamu cukup memilih pekerjaannya dan mengisi satu kalimat pendek. Hasilnya berupa **rumus Excel asli**, bukan angka mati, jadi file tetap hidup kalau datanya berubah.

## Cara pakai

| 1. Masukkan file | 2. Pilih saran atau cari pekerjaan |
|---|---|
| <img src="docs/screenshots/layar-awal.png" alt="Layar awal dengan kotak file"> | <img src="docs/screenshots/saran.png" alt="Saran pekerjaan yang dibaca dari isi sheet"> |
| Tarik file `.xlsx`, `.xlsm`, atau `.csv` ke kotaknya, atau klik **Pilih file**. | Panel kiri langsung menyarankan pekerjaan yang cocok dari judul dan isi kolom. Bisa juga cari sendiri, misalnya "nilai akhir". |

| 3. Cek preview | 4. Terapkan dan download |
|---|---|
| <img src="docs/screenshots/preview.png" alt="Preview nilai akhir dengan bobot"> | <img src="docs/screenshots/hasil.png" alt="Hasil sudah diterapkan ke kolom G"> |
| Hasilnya tampil dulu sebagai preview. Filemu belum berubah sampai kamu klik **Terapkan**. | Rumusnya masuk ke kolom kosong. Bisa dibatalkan dan diulangi, lalu **Download**. |

## Yang bisa dikerjakan

110 pekerjaan siap pakai, dibagi ke 12 kategori:

| Kategori | Contoh |
|---|---|
| Hitung | Jumlah, rata-rata, nilai akhir dengan bobot, tambah dan kurangi kolom per baris |
| Hitung dengan syarat | Total per kelompok, hitung yang memenuhi syarat, total antara dua tanggal |
| Persen dan perubahan | Persen dari total, capaian target, naik atau turun berapa persen, harga setelah diskon |
| Cari dan cocokkan | Ambil data dari tabel lain, cek apakah data ada di daftar lain, bandingkan dua daftar |
| Kondisi dan label | Predikat A, B, C, D, label kalau memenuhi syarat, tandai yang lewat jatuh tempo |
| Rapikan data | Hapus duplikat, rapikan spasi, samakan format nomor HP, ubah teks jadi angka atau tanggal |
| Olah teks | Gabung kolom, pisahkan nama depan dan belakang, terbilang, angka jadi teks Rupiah |
| Tanggal dan waktu | Umur atau masa kerja, selisih hari kerja, jam kerja lewat tengah malam |
| Urutkan dan saring | Peringkat, peringkat per kelompok, 10 teratas, saring ke sheet baru |
| Rekap dan susun ulang | Rekap per bulan, rekap dua arah (cabang × bulan), gabungkan beberapa sheet |
| Keuangan | Cicilan per bulan, tabel angsuran pinjaman, penyusutan aset, titik impas |
| Statistik | Ringkasan data, simpangan baku, persentil, korelasi dua kolom |

Selain itu ada 496 fungsi Excel yang bisa dipakai langsung lewat form, dengan contoh untuk tiap fungsi.

## Filemu tetap di perangkatmu

- File dibaca dan diolah di browser. Nggak ada server, nggak ada analytics yang membaca isi file.
- File hasil dibuat dari salinan file asli. Yang diubah cuma sel yang kamu terapkan, jadi grafik, gambar, macro, dan format lain tetap utuh.
- Data asli nggak ditimpa. Hasil masuk ke kolom kosong atau sheet baru, kecuali kamu sendiri yang memilih untuk menimpa.

<p align="center">
  <img src="docs/screenshots/tarik-file.png" alt="Kotak file saat file sedang ditarik" width="640">
  &nbsp;
  <img src="docs/screenshots/hp.png" alt="Tampilan di HP" width="180">
</p>

Simplify Excel tidak berafiliasi dengan Microsoft.

## Menjalankan sendiri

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

Isinya situs statis: perintah build `npm run build`, folder `dist`. Di Vercel cukup impor repo ini, pengaturannya terbaca otomatis. Header keamanan sudah disiapkan di `vercel.json` (Vercel) dan `public/_headers` (Netlify, Cloudflare Pages). CSP utama disisipkan ke HTML saat build dan menutup semua sambungan ke luar.

## Dibangun dengan

React 19, TypeScript, Vite, [Univer](https://github.com/dream-num/univer) (edisi open source) untuk grid dan mesin hitung, dan [fflate](https://github.com/101arrowz/fflate) untuk membaca dan menulis paket `.xlsx`.

## Untuk pengembang

- **Menambah aksi:** satu aksi satu file di `src/actions/<kategori>/`, tesnya di sebelahnya. Form, pencarian, preview, dan penjelasan terbentuk dari definisi itu.
- **Menambah fungsi Excel:** satu baris per fungsi di `src/functions/data/`.
- **Dokumen:** alur dan batasan di [docs/PRD.md](docs/PRD.md), cara kerja di [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), standar preview di [docs/FIDELITY.md](docs/FIDELITY.md), status dan hal yang belum bisa di [PROGRESS.md](PROGRESS.md).
