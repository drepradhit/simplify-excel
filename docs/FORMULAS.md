# Katalog rumus

Dua lapis. Lapis 1 (bagian A) buat pekerjaan umum dengan bahasa sehari-hari. Lapis 2 (bagian B) mencakup semua fungsi, dengan form yang dibuat otomatis.

Di dropdown, **Kategori** isinya kategori bagian A, lalu satu pemisah, lalu "Semua fungsi Excel" yang isinya kategori bagian B.

Rumus di bawah adalah pola. `[Kolom]` diganti rentang sebenarnya. `X`, `Y`, `n` diganti isian user.

# Bagian A: aksi siap pakai

## Hitung

| Pilihan di menu | Pola rumus |
|---|---|
| Jumlahkan satu kolom | `SUM([Kolom])` |
| Rata-rata | `AVERAGE([Kolom])` |
| Nilai terbesar dan terkecil | `MAX([Kolom]), MIN([Kolom])` |
| Nilai tengah | `MEDIAN([Kolom])` |
| Nilai yang paling sering muncul | `MODE.SNGL([Kolom])` |
| Tambah, kurang, kali, atau bagi dua kolom | `[A]*[B]; pembagian: IF([B]=0,"",[A]/[B])` |
| Nilai akhir dengan bobot | `ROUND([Tugas]*30%+[UTS]*30%+[UAS]*40%,2)`, dikosongkan kalau semua nilainya kosong |
| Jumlahkan beberapa kolom per baris | `SUM(A2:D2)` |
| Tambah dan kurangi beberapa kolom per baris | `SUM([Tambah])-SUM([Kurang])` |
| Rata-rata beberapa kolom per baris | `IF(COUNT(A2:D2)=0,"",AVERAGE(A2:D2))` |
| Total berjalan (kumulatif) | `SUM(A$2:A2)` |
| Total hanya dari baris yang tampil setelah difilter | `SUBTOTAL(109,[Kolom])` |
| Total dari jumlah kali harga | `SUMPRODUCT([Jumlah],[Harga])` |
| Bulatkan angka (biasa, ke atas, ke bawah) | `ROUND, ROUNDUP, ROUNDDOWN` |
| Bulatkan ke kelipatan (500, 1.000) | `MROUND, CEILING, FLOOR` |
| Sisa bagi | `MOD(A2,n)` |

## Hitung dengan syarat

| Pilihan di menu | Pola rumus |
|---|---|
| Total per kelompok | Sheet baru berisi daftar unik, lalu SUMIFS |
| Rata-rata per kelompok | `AVERAGEIFS` |
| Jumlah data per kelompok | `COUNTIFS` |
| Terbesar atau terkecil per kelompok | `MAXIFS, MINIFS; Excel lama: AGGREGATE` |
| Total kalau memenuhi satu atau beberapa syarat | `SUMIFS` |
| Hitung berapa yang memenuhi syarat | `COUNTIFS` |
| Hitung sel yang terisi atau kosong | `COUNTA, COUNTBLANK` |
| Hitung berapa macam nilai yang berbeda | `SUMPRODUCT(([Kolom]<>"")/COUNTIF([Kolom],[Kolom]&""))` |
| Total antara dua tanggal | `SUMIFS dengan ">=" dan "<="` |

## Persen dan perubahan

| Pilihan di menu | Pola rumus |
|---|---|
| Persen dari total | `A2/SUM(A$2:A$n)` |
| Naik atau turun berapa persen | `IF([Lama]=0,"",([Baru]-[Lama])/[Lama])` |
| Harga setelah diskon | `[Harga]*(1-[Diskon])` |
| Tambah pajak (tarif diisi user) | `[Harga]*(1+tarif)` |
| Pisahkan pajak dari harga total | `[Total]/(1+tarif)` |
| Margin dan markup | `([Jual]-[Modal])/[Jual]; ([Jual]-[Modal])/[Modal]` |
| Capaian target | `[Realisasi]/[Target]` |

## Cari dan cocokkan

| Pilihan di menu | Pola rumus |
|---|---|
| Ambil data dari tabel lain | `IFERROR(INDEX([Ambil],MATCH(A2,[Kunci],0)),"Tidak ditemukan"); baru: XLOOKUP` |
| Ambil data dengan dua kunci | `INDEX dan MATCH dengan kolom bantu, atau XLOOKUP` |
| Cek apakah data ini ada di daftar lain | `IF(COUNTIF([Daftar],A2)>0,"Ada","Tidak ada")` |
| Bandingkan dua daftar, tampilkan yang beda | `COUNTIF dua arah, hasil di sheet baru` |
| Cari nilai berdasarkan rentang (tarif, grade) | `LOOKUP(A2,[Batas bawah],[Hasil])` |
| Cari data terakhir dari suatu nama | `LOOKUP(2,1/([Nama]=X),[Ambil])` |
| Ambil semua baris yang cocok | `FILTER; Excel lama: salin nilai ke sheet baru` |

## Kondisi dan label

| Pilihan di menu | Pola rumus |
|---|---|
| Kasih label kalau memenuhi syarat | `IF([Nilai]>=75,"Lulus","Tidak lulus")` |
| Label bertingkat (A, B, C, D) | `IF bertingkat; baru: IFS` |
| Label dengan beberapa syarat sekaligus | `IF(AND(...)), IF(OR(...))` |
| Ganti kode jadi keterangan | `SWITCH; Excel lama: tabel bantu dan INDEX/MATCH` |
| Ganti error dengan teks atau kosong | `IFERROR(rumus,"")` |
| Tandai sel kosong | `IF(TRIM(A2)="","Belum diisi","")` |
| Tandai yang lewat jatuh tempo | `IF([Jatuh tempo]<TODAY(),"Terlambat","")` |

## Rapikan data

| Pilihan di menu | Pola rumus |
|---|---|
| Hapus baris duplikat | Nilai di sheet baru; user milih kolom penentu |
| Tandai duplikat tanpa menghapus | `IF(COUNTIF([Kolom],A2)>1,"Duplikat","")` |
| Rapikan spasi berlebih | `TRIM(SUBSTITUTE(A2,CHAR(160)," "))` |
| Ubah besar kecil huruf | `UPPER, LOWER, PROPER` |
| Ubah teks jadi angka | `VALUE, NUMBERVALUE(A2,",",".")` |
| Ubah teks jadi tanggal | `DATE(...) dari potongan teks, urutan dikonfirmasi user` |
| Hapus baris kosong | Nilai di sheet baru |
| Isi sel kosong dengan nilai di atasnya | `IF(A3="",B2,A3)` |
| Cari dan ganti teks | `SUBSTITUTE(A2,X,Y)` |
| Hapus karakter aneh | `CLEAN(A2)` |
| Samakan format nomor HP (08 atau +62) | `SUBSTITUTE dan IF, hasil sebagai teks` |

## Olah teks

| Pilihan di menu | Pola rumus |
|---|---|
| Gabungkan beberapa kolom | `A2&" "&B2; baru: TEXTJOIN` |
| Pisahkan nama depan dan belakang | `LEFT, MID, FIND` |
| Pisahkan teks berdasarkan tanda | `TRIM(MID(SUBSTITUTE(...),...)); baru: TEXTSPLIT` |
| Ambil beberapa huruf dari kiri, kanan, atau tengah | `LEFT, RIGHT, MID` |
| Ambil teks sebelum atau sesudah tanda | `LEFT/MID dengan FIND; baru: TEXTBEFORE, TEXTAFTER` |
| Hitung jumlah huruf atau kata | `LEN(A2); kata: LEN dan SUBSTITUTE` |
| Tambah angka nol di depan | `TEXT(A2,"00000")` |
| Cek apakah teks mengandung kata | `ISNUMBER(SEARCH(X,A2))` |
| Sensor sebagian teks | `LEFT(A2,n)&REPT("*",LEN(A2)-n)` |
| Bikin kode otomatis | `"INV-"&TEXT(ROW()-n,"0000")` |
| Angka jadi teks Rupiah | `"Rp"&TEXT(A2,"#,##0"), ikut setelan regional` |
| Terbilang (angka jadi kalimat) | Nggak ada fungsi bawaan; hitung di app, tulis sebagai nilai |

## Tanggal dan waktu

| Pilihan di menu | Pola rumus |
|---|---|
| Hitung umur atau masa kerja | `DATEDIF([Lahir],TODAY(),"Y")` |
| Selisih hari, bulan, atau tahun | `[Akhir]-[Awal], DATEDIF` |
| Selisih hari kerja | `NETWORKDAYS.INTL, daftar libur diisi user` |
| Tambah hari, bulan, atau hari kerja | `A2+n, EDATE, WORKDAY.INTL` |
| Ambil hari, bulan, atau tahun | `DAY, MONTH, YEAR` |
| Nama hari atau bulan dalam bahasa Indonesia | `CHOOSE(WEEKDAY(A2),"Minggu","Senin",...)` |
| Tanggal akhir bulan | `EOMONTH(A2,0)` |
| Minggu ke berapa, kuartal ke berapa | `ISOWEEKNUM; ROUNDUP(MONTH(A2)/3,0)` |
| Sisa hari ke tanggal tertentu | `A2-TODAY()` |
| Hitung jam kerja, termasuk lewat tengah malam | `MOD([Pulang]-[Masuk],1)` |
| Ubah jam jadi angka desimal | `A2*24` |

## Urutkan dan saring

| Pilihan di menu | Pola rumus |
|---|---|
| Urutkan data | Nilai di sheet baru; baru: SORTBY |
| Saring data ke sheet baru | Nilai di sheet baru; baru: FILTER |
| Ambil 10 teratas atau terbawah | `LARGE, SMALL dengan INDEX` |
| Kasih peringkat | `RANK.EQ([Nilai],[Kolom],0)` |
| Peringkat per kelompok | `COUNTIFS([Kelompok],A2,[Nilai],">"&B2)+1` |
| Daftar nilai unik | Nilai di sheet baru; baru: UNIQUE |
| Ambil data acak | `RAND() lalu urutkan, tulis sebagai nilai` |
| Nomor urut otomatis | `ROW()-n` |

## Rekap dan susun ulang

| Pilihan di menu | Pola rumus |
|---|---|
| Rekap per bulan | `SUMIFS dengan batas awal dan akhir bulan` |
| Rekap dua arah (misalnya cabang × bulan) | `SUMIFS di sheet baru` |
| Tambah baris total di bawah tabel | `SUM per kolom angka` |
| Gabungkan beberapa sheet jadi satu | Nilai di sheet baru, kolom dicocokkan dari nama |
| Pisahkan data jadi sheet per kelompok | Nilai di beberapa sheet baru |
| Tukar baris dan kolom | `INDEX dengan ROW dan COLUMN; baru: TRANSPOSE` |
| Ubah tabel melebar jadi memanjang | Nilai di sheet baru |

## Keuangan

| Pilihan di menu | Pola rumus |
|---|---|
| Cicilan per bulan | `-PMT(bunga/12,tenor,pinjaman)` |
| Tabel angsuran pinjaman | `PPMT, IPMT, sisa pokok di sheet baru` |
| Nilai tabungan di masa depan | `-FV(bunga/12,n,setoran,saldo awal)` |
| Nabung berapa per bulan biar tercapai | `-PMT(bunga/12,n,-saldo awal,target)` |
| Penyusutan aset | `SLN, DB, DDB, SYD` |
| Kelayakan investasi | `modal awal + NPV(bunga,[Arus kas]), IRR, XIRR` |
| Titik impas | `biaya tetap/(harga-biaya variabel)` |

## Statistik

| Pilihan di menu | Pola rumus |
|---|---|
| Ringkasan data | `COUNT, AVERAGE, MEDIAN, STDEV.S, MIN, MAX, QUARTILE.INC` |
| Simpangan baku dan variansi | `STDEV.S, STDEV.P, VAR.S, VAR.P` |
| Hubungan dua kolom (korelasi) | `CORREL([A],[B])` |
| Garis tren dan perkiraan | `SLOPE, INTERCEPT, RSQ, FORECAST.LINEAR` |
| Sebaran data per rentang | `COUNTIFS per rentang, atau FREQUENCY` |
| Persentil dan kuartil | `PERCENTILE.INC, QUARTILE.INC` |
| Cari data yang menyimpang jauh | `QUARTILE.INC dan batas 1,5 × IQR` |
| Uji beda dua kelompok | `T.TEST, F.TEST` |

# Bagian B: semua fungsi Excel

Daftar ini diambil dari mesin hitung Univer `1.6.3` dan dicek mana yang punya implementasi. **496 fungsi didukung**, 31 terbatas. Nama yang cuma ada di Univer atau Google Sheets sudah dikeluarkan, karena bakal error di Excel: ARRAY_CONSTRAIN, AVERAGE.WEIGHTED, EPOCHTODATE, FLATTEN, ISBETWEEN, ISDATE, ISEMAIL, ISURL, MARGINOFERROR, REGEXMATCH, ROUNDBANK, TO_DATE.

Microsoft terus nambah fungsi. Di awal Fase 5, cocokkan daftar ini dengan halaman "Excel functions (alphabetical)" di support.microsoft.com, lalu tambahkan yang kurang ke kelompok didukung atau terbatas.

**Aturan tampilan**
- Tiap fungsi punya judul bahasa Indonesia, nama fungsi di sebelahnya, satu kalimat kegunaan, dan form dari parameternya. Contoh: "Jumlahkan dengan beberapa syarat · SUMIFS".
- Parameter berupa pilihan angka (misalnya `match_type` 0/1/-1) jadi dropdown dengan arti, bukan isian angka.
- Fungsi logika lanjutan (LAMBDA, LET, MAP, REDUCE, SCAN, BYROW, BYCOL, MAKEARRAY) pakai isian rumus bebas dengan contoh, karena nggak cocok dijadikan form.
- "Didukung" artinya mesin punya implementasinya. Kebenaran hasilnya tetap harus dites.

### Matematika (82)

ABS, ACOS, ACOSH, ACOT, ACOTH, AGGREGATE, ARABIC, ASIN, ASINH, ATAN, ATAN2, ATANH, BASE, CEILING, CEILING.MATH, CEILING.PRECISE, COMBIN, COMBINA, COS, COSH, COT, COTH, CSC, CSCH, DECIMAL, DEGREES, EVEN, EXP, FACT, FACTDOUBLE, FLOOR, FLOOR.MATH, FLOOR.PRECISE, GCD, INT, ISO.CEILING, LCM, LET, LN, LOG, LOG10, MDETERM, MINVERSE, MMULT, MOD, MROUND, MULTINOMIAL, MUNIT, ODD, PI, POWER, PRODUCT, QUOTIENT, RADIANS, RAND, RANDARRAY, RANDBETWEEN, ROMAN, ROUND, ROUNDDOWN, ROUNDUP, SEC, SECH, SEQUENCE, SERIESSUM, SIGN, SIN, SINH, SQRT, SQRTPI, SUBTOTAL, SUM, SUMIF, SUMIFS, SUMPRODUCT, SUMSQ, SUMX2MY2, SUMX2PY2, SUMXMY2, TAN, TANH, TRUNC

### Statistik (107)

AVEDEV, AVERAGE, AVERAGEA, AVERAGEIF, AVERAGEIFS, BETA.DIST, BETA.INV, BINOM.DIST, BINOM.DIST.RANGE, BINOM.INV, CHISQ.DIST, CHISQ.DIST.RT, CHISQ.INV, CHISQ.INV.RT, CHISQ.TEST, CONFIDENCE.NORM, CONFIDENCE.T, CORREL, COUNT, COUNTA, COUNTBLANK, COUNTIF, COUNTIFS, COVARIANCE.P, COVARIANCE.S, DEVSQ, EXPON.DIST, F.DIST, F.DIST.RT, F.INV, F.INV.RT, F.TEST, FISHER, FISHERINV, FORECAST, FORECAST.LINEAR, FREQUENCY, GAMMA, GAMMA.DIST, GAMMA.INV, GAMMALN, GAMMALN.PRECISE, GAUSS, GEOMEAN, GROWTH, HARMEAN, HYPGEOM.DIST, INTERCEPT, KURT, LARGE, LINEST, LOGEST, LOGNORM.DIST, LOGNORM.INV, MAX, MAXA, MAXIFS, MEDIAN, MIN, MINA, MINIFS, MODE.MULT, MODE.SNGL, NEGBINOM.DIST, NORM.DIST, NORM.INV, NORM.S.DIST, NORM.S.INV, PEARSON, PERCENTILE.EXC, PERCENTILE.INC, PERCENTRANK.EXC, PERCENTRANK.INC, PERMUT, PERMUTATIONA, PHI, POISSON.DIST, PROB, QUARTILE.EXC, QUARTILE.INC, RANK.AVG, RANK.EQ, RSQ, SKEW, SKEW.P, SLOPE, SMALL, STANDARDIZE, STDEV.P, STDEV.S, STDEVA, STDEVPA, STEYX, T.DIST, T.DIST.2T, T.DIST.RT, T.INV, T.INV.2T, T.TEST, TREND, TRIMMEAN, VAR.P, VAR.S, VARA, VARPA, WEIBULL.DIST, Z.TEST

### Logika (20)

AND, BYCOL, BYROW, FALSE, GROUPBY, IF, IFERROR, IFNA, IFS, LAMBDA, MAKEARRAY, MAP, NOT, OR, PERCENTOF, REDUCE, SCAN, SWITCH, TRUE, XOR

### Pencarian dan referensi (36)

ADDRESS, AREAS, CHOOSE, CHOOSECOLS, CHOOSEROWS, COLUMN, COLUMNS, DROP, EXPAND, FILTER, FORMULATEXT, GETPIVOTDATA, HLOOKUP, HSTACK, HYPERLINK, IMAGE, INDEX, INDIRECT, LOOKUP, MATCH, OFFSET, ROW, ROWS, SORT, SORTBY, TAKE, TOCOL, TOROW, TRANSPOSE, UNIQUE, VLOOKUP, VSTACK, WRAPCOLS, WRAPROWS, XLOOKUP, XMATCH

### Teks (46)

ARRAYTOTEXT, ASC, BAHTTEXT, CHAR, CLEAN, CODE, CONCAT, CONCATENATE, DBCS, DOLLAR, EXACT, FIND, FINDB, FIXED, LEFT, LEFTB, LEN, LENB, LOWER, MID, MIDB, NUMBERVALUE, PROPER, REGEXEXTRACT, REGEXREPLACE, REGEXTEST, REPLACE, REPLACEB, REPT, RIGHT, RIGHTB, SEARCH, SEARCHB, SUBSTITUTE, T, TEXT, TEXTAFTER, TEXTBEFORE, TEXTJOIN, TEXTSPLIT, TRIM, UNICHAR, UNICODE, UPPER, VALUE, VALUETOTEXT

### Tanggal dan waktu (25)

DATE, DATEDIF, DATEVALUE, DAY, DAYS, DAYS360, EDATE, EOMONTH, HOUR, ISOWEEKNUM, MINUTE, MONTH, NETWORKDAYS, NETWORKDAYS.INTL, NOW, SECOND, TIME, TIMEVALUE, TODAY, WEEKDAY, WEEKNUM, WORKDAY, WORKDAY.INTL, YEAR, YEARFRAC

### Keuangan (55)

ACCRINT, ACCRINTM, AMORDEGRC, AMORLINC, COUPDAYBS, COUPDAYS, COUPDAYSNC, COUPNCD, COUPNUM, COUPPCD, CUMIPMT, CUMPRINC, DB, DDB, DISC, DOLLARDE, DOLLARFR, DURATION, EFFECT, FV, FVSCHEDULE, INTRATE, IPMT, IRR, ISPMT, MDURATION, MIRR, NOMINAL, NPER, NPV, ODDFPRICE, ODDFYIELD, ODDLPRICE, ODDLYIELD, PDURATION, PMT, PPMT, PRICE, PRICEDISC, PRICEMAT, PV, RATE, RECEIVED, RRI, SLN, SYD, TBILLEQ, TBILLPRICE, TBILLYIELD, VDB, XIRR, XNPV, YIELD, YIELDDISC, YIELDMAT

### Informasi sel (19)

CELL, ERROR.TYPE, ISBLANK, ISERR, ISERROR, ISEVEN, ISFORMULA, ISLOGICAL, ISNA, ISNONTEXT, ISNUMBER, ISODD, ISREF, ISTEXT, N, NA, SHEET, SHEETS, TYPE

### Teknik (54)

BESSELI, BESSELJ, BESSELK, BESSELY, BIN2DEC, BIN2HEX, BIN2OCT, BITAND, BITLSHIFT, BITOR, BITRSHIFT, BITXOR, COMPLEX, CONVERT, DEC2BIN, DEC2HEX, DEC2OCT, DELTA, ERF, ERF.PRECISE, ERFC, ERFC.PRECISE, GESTEP, HEX2BIN, HEX2DEC, HEX2OCT, IMABS, IMAGINARY, IMARGUMENT, IMCONJUGATE, IMCOS, IMCOSH, IMCOT, IMCSC, IMCSCH, IMDIV, IMEXP, IMLN, IMLOG10, IMLOG2, IMPOWER, IMPRODUCT, IMREAL, IMSEC, IMSECH, IMSIN, IMSINH, IMSQRT, IMSUB, IMSUM, IMTAN, OCT2BIN, OCT2DEC, OCT2HEX

### Database (12)

DAVERAGE, DCOUNT, DCOUNTA, DGET, DMAX, DMIN, DPRODUCT, DSTDEV, DSTDEVP, DSUM, DVAR, DVARP

### Web (2)

ENCODEURL, FILTERXML

### Kompatibilitas (versi lama, untuk file lama) (38)

BETADIST, BETAINV, BINOMDIST, CHIDIST, CHIINV, CHITEST, CONFIDENCE, COVAR, CRITBINOM, EXPONDIST, FDIST, FINV, FTEST, GAMMADIST, GAMMAINV, HYPGEOMDIST, LOGINV, LOGNORMDIST, MODE, NEGBINOMDIST, NORMDIST, NORMINV, NORMSDIST, NORMSINV, PERCENTILE, PERCENTRANK, POISSON, QUARTILE, RANK, STDEV, STDEVP, TDIST, TINV, TTEST, VAR, VARP, WEIBULL, ZTEST

### Terbatas (31)

Tetap muncul di pencarian dengan alasannya. Rumus yang sudah ada di file user tetap aman, dan preview-nya pakai nilai terakhir yang disimpan Excel.

| Fungsi | Alasan |
|---|---|
| CALL | memanggil DLL |
| CUBEKPIMEMBER | butuh koneksi ke server OLAP |
| CUBEMEMBER | butuh koneksi ke server OLAP |
| CUBEMEMBERPROPERTY | butuh koneksi ke server OLAP |
| CUBERANKEDMEMBER | butuh koneksi ke server OLAP |
| CUBESET | butuh koneksi ke server OLAP |
| CUBESETCOUNT | butuh koneksi ke server OLAP |
| CUBEVALUE | butuh koneksi ke server OLAP |
| DETECTLANGUAGE | butuh layanan Microsoft |
| ENTITY | butuh tipe data tertaut Microsoft |
| EUROCONVERT | butuh add-in Euro Currency Tools |
| FIELDVALUE | butuh tipe data tertaut Microsoft |
| FORECAST.ETS | belum ada di mesin hitung |
| FORECAST.ETS.CONFINT | belum ada di mesin hitung |
| FORECAST.ETS.SEASONALITY | belum ada di mesin hitung |
| FORECAST.ETS.STAT | belum ada di mesin hitung |
| FORMATNUMBER | belum ada di mesin hitung |
| IMCOTH | hanya ada di Google Sheets, di Excel jadi #NAME? |
| IMLOG | hanya ada di Google Sheets, di Excel jadi #NAME? |
| IMTANH | hanya ada di Google Sheets, di Excel jadi #NAME? |
| INFO | membaca lingkungan Excel |
| ISOMITTED | hanya bermakna di dalam LAMBDA |
| JIS | hanya ada di Excel bahasa Jepang, pakai DBCS |
| PHONETIC | khusus teks Jepang, belum ada di mesin hitung |
| PIVOTBY | belum ada di mesin hitung |
| REGISTER.ID | memanggil DLL |
| RTD | butuh program COM di Windows |
| STOCKHISTORY | butuh layanan data Microsoft |
| TRANSLATE | butuh layanan Microsoft |
| TRIMRANGE | belum ada di mesin hitung |
| WEBSERVICE | butuh internet, sedangkan app ini offline |
