# Desain

## Arah

Alat kerja yang tenang. Yang paling menonjol di layar adalah data user. Chrome aplikasinya tipis, rata, dan nggak minta perhatian. Pembedanya ada di satu hal: form berupa **kalimat yang bisa diisi**, bukan tumpukan label dan input.

> Jumlahkan **[Total Harga ▾]** untuk tiap **[Cabang ▾]**, taruh di **[sheet baru ▾]**.

## Layout desktop

```
┌──────────────────────────────────────────────────────────────┐
│ logo   penjualan-maret.xlsx          Batalkan Ulangi Download│ 56px
├───────────────────┬──────────────────────────────────────────┤
│ Cari…             │                                          │
│ Kategori      [▾] │                                          │
│ Mau ngapain   [▾] │              grid                        │
│                   │                                          │
│ kalimat isian     │                                          │
│                   │                                          │
│ Rumus yang dipakai│                                          │
│ [Terapkan]        │                                          │
├───────────────────┴──────────────────────────────────────────┤
│ Sheet1 Sheet2            Header: baris 3 · 1.204 baris · 100%│ 32px
└──────────────────────────────────────────────────────────────┘
   344px
```

- Panel dan grid dipisah satu garis 1px. Bukan kartu melayang, nggak ada bayangan.
- Panel bisa ditutup biar grid lebih lega.
- Belum ada file: cuma layar awal (permintaan user, 17 Desember 2026), satu kolom di tengah: logo, satu judul, satu deskripsi, lalu satu kotak file (gambar lembar kerja, "Tarik file Excel ke sini", tombol "Pilih file"; seluruh kotak bisa diklik), format dan privasi. Nggak ada contoh hasil atau bidang hijau. Saat file ditarik di atas layar, kotaknya maju, lembarnya terangkat, selnya menyala berurutan, dan tulisan lain meredup. Memuat dan error tampil di kotak yang sama; animasi memuat cuma opacity dan transform supaya tetap mulus saat file besar dibaca.
- Motif khas: area taruh file digambar seperti sel aktif Excel, garis 2px dengan kotak kecil di pojok kanan bawah. Bentuk kotak yang sama ada di logo.
- Layar di bawah 768px: grid di atas, panel jadi bottom sheet. Target sentuh minimal 44px.

## Warna

```css
:root {
  --bg: #FFFFFF;
  --surface: #F5F7F6;        /* panel, status bar */
  --line: #DCE2DF;           /* garis pemisah, dekoratif */
  --control-line: #7C8781;   /* border input, 3.7:1 di putih */
  --text: #1B1F1D;           /* 16.7:1 */
  --text-muted: #5A635E;     /* 6.2:1 */
  --accent: #107C41;         /* hijau Excel, 5.3:1 */
  --accent-strong: #0B5C30;  /* hover, pressed */
  --accent-soft: #E7F3EC;    /* sel hasil, item terpilih */
  --danger: #B3261E;
  --warn-text: #7A4F00;
  --warn-bg: #FFF6E0;
}
```

Hijau cuma dipakai untuk lima hal: tombol utama, sel terpilih di grid, tanda sel hasil, fokus keyboard, dan area taruh file. Di tempat lain, hapus. Header bar tetap putih, bukan hijau penuh.

## Tipografi

- UI: IBM Plex Sans, di-host sendiri. 400 untuk teks, 500 untuk label, 600 untuk tombol utama dan judul aksi.
- Ukuran: 13px status bar, 14px UI, 16px kalimat isian, 20px judul aksi, judul layar awal 72px (56px di laptop kecil, 40px di HP), deskripsinya 18px. Nggak ada ukuran lain.
- Angka pakai `font-variant-numeric: tabular-nums`.
- Rumus: IBM Plex Mono 13px.
- Isi grid ikut font di file user, bukan font UI.

## Bentuk dan jarak

- Radius 6px untuk kontrol, 0 untuk panel dan grid.
- Jarak kelipatan 4: 4, 8, 12, 16, 24.
- Bayangan cuma untuk menu yang melayang: `0 4px 12px rgb(27 31 29 / 0.12)`.
- Tinggi kontrol 36px di desktop.
- Ikon: satu set garis, 16px, dan hanya kalau bantu ngenalin tombol. Dropdown kategori cukup teks.
- Gerak: 120ms untuk menu. Sel hasil muncul dengan latar `--accent-soft`. Hormati `prefers-reduced-motion`.

## Komponen

**Dropdown:** bisa diketik buat nyari, jalan penuh dengan keyboard, nampilin nama kolom plus 2 contoh isinya ("Cabang: Bandung, Cimahi"). Contoh isi ini yang bikin user yakin milih kolom yang benar.

**Pilih dari grid:** waktu isian kolom aktif, user bisa klik header kolom di grid buat ngisi. Untuk aksi yang hasilnya beberapa angka saja (rata-rata, jumlah, nilai terbesar, dan sejenisnya), user juga bisa blok sebagian sel. Sel kosong di ujung blok, atau sel kosong yang diklik sesudahnya, jadi tempat hasilnya.

**Saran:** kalau belum ada pekerjaan yang dipilih, panel menampilkan sampai enam saran dari judul dan isi kolom sheet yang aktif. Bentuknya daftar bergaris, bukan kartu. Tiap saran langsung membuka preview dengan isian lengkap. Setelah Terapkan, tiga saran berikutnya tampil di bawah "Lanjut ke".

**Batalkan dan Ulangi:** Ctrl+Z dan Cmd+Z jalan di mana pun fokusnya, kecuali saat teks baru diketik di isian atau di sel. Preview yang belum diterapkan juga bisa dibatalkan dan diulangi. Setelah hasil dibatalkan, preview tidak dipasang lagi; panel bilang apa yang dibatalkan dan menawarkan "Buka isiannya lagi".

**Peringatan:** muncul di bawah isian yang bermasalah, bukan toast. Selalu ada tombol perbaikannya: "12 sel di kolom Harga tersimpan sebagai teks. [Ubah jadi angka]"

**Semua state wajib ada:** kosong, memuat, siap, preview, diterapkan, error, file besar.

## Tulisan

- Pendek, pakai kata sehari-hari, sapaan "kamu".
- Tombol nyebut akibatnya: "Terapkan", "Download", "Ubah jadi angka".
- Nama fungsi Excel nggak muncul di menu lapis 1. Cuma ada di "Rumus yang dipakai" dan pencarian.
- Error nyebut apa yang salah dan cara betulinnya. Contoh: "File ini dikunci password. Buka di Excel, hapus password lewat File > Info, lalu coba lagi."
- Nggak ada emoji, tanda seru, atau kata "mudah", "cepat", "powerful", "ajaib".

## Yang dilarang

Gradien, glassmorphism, glow, blob, kartu di dalam kartu, badge "Baru", ikon sparkle, ilustrasi 3D, label huruf kapital berjarak lebar, animasi masuk saat scroll, kartu fitur tiga kolom, mockup palsu, dark mode.

## Aksesibilitas

Kontras teks minimal 4.5:1. Fokus selalu kelihatan. Semua isian punya label. Perubahan hasil diumumkan lewat `aria-live`. Alur lengkap bisa diselesaikan tanpa mouse.
