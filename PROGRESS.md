# Progress

Terakhir diperbarui: 17 Desember 2026

## Status

Fase 0 selesai dari sisi kode. Uji di Excel asli belum dilakukan (lihat "Perlu dicek user").

## Keputusan

| Keputusan | Alasan |
|---|---|
| Titik "Berhenti" di roadmap dilewati, logo dipilih Claude | Permintaan user, 17 Desember 2026: selesaikan tanpa berhenti dan tanpa bertanya |
| Logo jadi satu-satunya pengecualian aturan hijau; item terpilih di menu pakai abu-abu dan centang | Disetujui user |
| Konverter sendiri, bukan `@zwight/luckyexcel` | Di fixture: luckyexcel crash di file bergrafik, kolom 30,71 jadi 244px (Excel 215px), shrink to fit dan catatan hilang, rumus bersama dan tabel tidak lengkap |
| Parser XML buatan sendiri (`src/xlsx/xml.ts`) | DOMParser tidak ada di Web Worker; sheetData dibaca streaming, sisanya sebagai pohon kecil |
| Filter, tabel, dan grafik digambar sendiri, plugin filter/table Univer tidak dipakai | Menyaring di grid tidak ikut ke file hasil, jadi tombolnya hanya tampilan |
| Font pengganti Arimo, Tinos, Cousine | Desain yang sama dengan Liberation Sans, Serif, Mono, tersedia sebagai paket npm |
| File `.xlsm` diunduh sebagai `.xlsm` | ARCHITECTURE aturan 11 mengalahkan nama di PRD |
| CSV dibuatkan paket xlsx minimal | CSV tidak punya paket asli untuk disalin |
| ExcelJS hanya dipakai `fixtures/make.mjs` | Penulis independen dari kode aplikasi; tidak masuk bundle |
| Format tanggal bawaan (id 14) tampil `dd/mm/yyyy` | Excel mengikuti regional Windows; targetnya pemakai Indonesia |

## Perlu dicek user

- Buka file hasil di Excel asli. Excel tidak ada di komputer ini dan LibreOffice tidak dijalankan.
