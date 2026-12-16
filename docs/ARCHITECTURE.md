# Arsitektur

## Stack

| Bagian | Pilihan | Catatan |
|---|---|---|
| App | Vite, React, TypeScript strict | SPA statis |
| Grid dan mesin hitung | Univer open source (`@univerjs/presets`, `@univerjs/preset-sheets-*`) | Apache-2.0. Versi 1.6.3 per 17 Desember 2026 |
| Baca dan tulis ZIP | `fflate` | MIT |
| Baca XML | Parser streaming di worker | Pilih di Fase 0, catat alasannya |
| State | Zustand atau reducer bawaan React | Jangan dua-duanya |
| Styling | CSS Modules + CSS variables | Token dari `DESIGN.md` |
| Tes | Vitest, Playwright | |
| Hosting | Statis (Vercel, Netlify, Cloudflare Pages) | |

Kunci semua versi paket Univer di angka yang sama persis. Versi campur bikin error yang susah dilacak.

Preset Univer open source yang relevan: `core`, `conditional-formatting`, `filter`, `data-validation`, `drawing`, `hyper-link`, `sort`, `table`, `note`, `find-replace`. Import/export dan chart bawaan Univer termasuk versi Pro, jadi nggak dipakai.

## Dua jalur terpisah

Ini keputusan paling penting di proyek ini.

```
file.xlsx ──┬─► [A] Paket asli (bytes, disimpan utuh di memori)
            │                                   │
            └─► [B] Konverter ─► data Univer ─► grid (tampilan + hitung)
                                       │        │
                                 daftar perubahan (patch)
                                       │        │
                                       └────────┴─► [C] Patcher XML ─► hasil.xlsx
```

- **Jalur A** nyimpen file asli apa adanya.
- **Jalur B** cuma buat tampilan dan hitung. Kalau ada yang nggak kebaca konverter, yang kena cuma preview.
- **Jalur C** nerapin patch ke salinan XML asli. Grafik, pivot, macro, gambar, dan style yang nggak disentuh tetap utuh karena nggak pernah ditulis ulang.

Jangan pernah export dari snapshot Univer, dan jangan buka-simpan lewat SheetJS atau ExcelJS. Cara itu bisa ngilangin elemen yang nggak dikenal library.

## Konverter (jalur B)

Di Fase 0, bandingkan dua opsi pakai fixture:
1. `@zwight/luckyexcel` (MIT, rilis npm terakhir Juni 2025, jadi cek kecocokannya dengan Univer versi sekarang).
2. Konverter sendiri dari OOXML ke `IWorkbookData`.

Pilih berdasarkan hasil checklist `FIDELITY.md`. Kalau opsi 1 bolong di banyak tempat, bikin opsi 2.

Yang sering kelewat waktu konversi:
- Warna tema plus `tint`, bukan cuma RGB.
- Style bertingkat: `cellStyleXfs` → `cellXfs` → `dxfs`.
- Shared formula dan array formula.
- Sistem tanggal 1904.
- Rich text dalam satu sel.
- Lebar kolom bergantung pada lebar karakter font default workbook.

## Patcher (jalur C)

Tipe patch minimum: `setCell`, `setColumnWidth`, `addSheet`, `addStyle`.

Aturan:
1. Fungsi baru wajib pakai prefix di XML, kalau nggak Excel nampilin `#NAME?`. Contoh: `_xlfn.XLOOKUP`, `_xlfn.IFS`, `_xlfn.TEXTJOIN`, `_xlfn.CONCAT`, `_xlfn._xlws.FILTER`, `_xlfn._xlws.SORT`. Bikin satu tabel prefix dan tes tiap entri.
2. Di XML, rumus selalu pakai nama fungsi Inggris, pemisah koma, dan titik desimal. Pilihan `;` cuma buat teks yang disalin user.
3. Rumus yang hasilnya melebar ke banyak sel butuh metadata dynamic array (`xl/metadata.xml` dan atribut `cm`). Tanpa itu, Excel bisa nambahin `@` dan hasilnya cuma satu sel.
4. Tulis juga nilai hasil hitung di `<v>`, supaya angka tetap muncul di aplikasi yang nggak menghitung ulang.
5. Setel `fullCalcOnLoad="1"` di `workbook.xml`, biar Excel menghitung ulang waktu file dibuka.
6. Hapus `xl/calcChain.xml` beserta entri content type dan relationship-nya kalau ada rumus yang berubah. Excel bikin ulang sendiri.
7. Teks baru ditulis sebagai `inlineStr`, biar nggak perlu nyentuh `sharedStrings.xml`. Escape karakter XML, dan pakai `xml:space="preserve"` kalau ada spasi di ujung.
8. Jangan sisipkan kolom atau baris di tengah data. Referensi rumus, merged cell, filter, dan grafik bakal geser. Pakai kolom kosong pertama di kanan tabel atau sheet baru.
9. `<row>` dan `<c>` harus tetap urut. Update `<dimension>`.
10. Kolom hasil meniru style kolom di sebelahnya (border, font, header).
11. File `.xlsm` tetap `.xlsm`, dan `vbaProject.bin` nggak disentuh.

## Definisi aksi

```ts
interface ActionDef {
  id: string;                    // "sum-by-group"
  category: CategoryId;
  label: string;                 // "Total per kelompok"
  keywords: string[];            // ["sumif", "jumlah per", "total tiap"]
  fields: FieldDef[];            // bikin form otomatis
  output: "column" | "cell" | "sheet";
  minExcel: "2007" | "2010" | "2013" | "2016" | "2019" | "2021" | "365";
  validate(input, ctx): Issue[]; // angka sebagai teks, tanggal ambigu, dst
  build(input, ctx): Patch[];    // rumus, tujuan, style
  explain(input, ctx): string;   // satu kalimat bahasa Indonesia
}
```

Form, pencarian, preview, dan penjelasan semuanya baca dari `ActionDef`. Nambah aksi baru berarti nambah satu file, tanpa ngubah komponen UI.

Lapis 2 dibuat dari `FUNCTION_LIST` di `@univerjs/engine-formula`. Tiap entri punya `functionName`, `functionType`, dan `functionParameter` (lengkap dengan `require`, `repeat`, `example`). Teksnya berupa kunci locale, dan paket ini punya locale `id-ID`. Cek kualitas terjemahannya, perbaiki yang kaku lewat file override.

## Aksi tanpa rumus yang cocok

Sebagian pekerjaan (hapus duplikat, pisah jadi banyak sheet) hasilnya data, bukan rumus. Untuk ini tulis nilai ke sheet baru, dan bilang di UI bahwa hasilnya nggak ikut berubah kalau data asal diubah.

## Keamanan

- Nilai sel selalu dirender sebagai teks, jangan `innerHTML`.
- Batasi ukuran hasil ekstrak ZIP buat nahan zip bomb. Tolak path entri yang mengandung `..`.
- Waktu impor CSV, sel berawalan `=`, `+`, `-`, atau `@` masuk sebagai teks kalau bukan angka.
- Hyperlink di file: hanya `http`, `https`, `mailto`.
- Pasang CSP. `connect-src 'self'` cukup karena app ini nggak butuh jaringan.

## Struktur folder

```
src/
  app/          shell, panel, status
  grid/         pembungkus Univer
  xlsx/
    read/       zip, xml, konverter
    patch/      patcher, prefix fungsi, metadata
  actions/      satu folder per kategori
  functions/    lapis 2, override teks Indonesia
  detect/       header, tipe kolom, format angka dan tanggal
  ui/           komponen kecil
  worker/
fixtures/       file .xlsx contoh
tests/
```
