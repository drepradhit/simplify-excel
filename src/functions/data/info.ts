export default String.raw`
CELL||Keterangan tentang sel|Menampilkan alamat, baris, kolom, atau jenis isi sebuah sel.|keterangan:o{"address"=alamat,"row"=nomor baris,"col"=nomor kolom,"contents"=isi,"type"=jenis isi};sel:r|=CELL("row",A20)|20
ERROR.TYPE||Nomor jenis error|Angka 1 sampai 8 sesuai jenis error. Kalau tidak error, hasilnya #N/A.|nilai:s|=ERROR.TYPE(1/0)|2
ISBLANK||Sel kosong?|Hasilnya TRUE kalau selnya kosong.|sel:s|=ISBLANK(A1)|TRUE
ISERR||Error selain #N/A?|Hasilnya TRUE untuk semua error kecuali #N/A.|nilai:s|=ISERR(NA())|FALSE
ISERROR||Error?|Hasilnya TRUE untuk semua jenis error.|nilai:s|=ISERROR(1/0)|TRUE
ISEVEN||Genap?|Hasilnya TRUE kalau angkanya genap.|angka:s|=ISEVEN(2.5)|TRUE
ISFORMULA|2013|Berisi rumus?|Hasilnya TRUE kalau selnya berisi rumus.|sel:r|=ISFORMULA(A2)|TRUE
ISLOGICAL||TRUE atau FALSE?|Hasilnya TRUE kalau isinya nilai logika.|nilai:s|=ISLOGICAL(TRUE)|TRUE
ISNA||#N/A?|Hasilnya TRUE kalau isinya #N/A.|nilai:s|=ISNA(NA())|TRUE
ISNONTEXT||Bukan teks?|Hasilnya TRUE kalau isinya bukan teks.|nilai:s|=ISNONTEXT(5)|TRUE
ISNUMBER||Angka?|Hasilnya TRUE kalau isinya angka.|nilai:s|=ISNUMBER(4)|TRUE
ISODD||Ganjil?|Hasilnya TRUE kalau angkanya ganjil.|angka:s|=ISODD(5)|TRUE
ISREF||Rujukan sel?|Hasilnya TRUE kalau isinya rujukan ke sel.|nilai:r|=ISREF(A1)|TRUE
ISTEXT||Teks?|Hasilnya TRUE kalau isinya teks.|nilai:s|=ISTEXT("a")|TRUE
N||Jadikan angka|TRUE jadi 1, tanggal jadi angka, dan teks jadi 0.|nilai:s|=N(TRUE)|1
NA||Nilai #N/A|Menandai data yang belum ada.||=NA()|#N/A
SHEET|2013|Nomor urut sheet|Sheet ke berapa di dalam file.|sel di sheet itu:r?|=SHEET()|1
SHEETS|2013|Banyak sheet|Banyak sheet di dalam file.||=SHEETS()|1
TYPE||Nomor jenis isi|1 untuk angka, 2 teks, 4 nilai logika, 16 error.|nilai:s|=TYPE("Smith")|2
`;
