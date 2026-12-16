export default String.raw`
AVEDEV||Rata-rata penyimpangan|Rata-rata jarak tiap angka dari rata-ratanya.|angka:r+|=AVEDEV(4,5,6,7,5,4,3)|1.020408
AVERAGE||Rata-rata|Rata-rata dari semua angka.|angka:r!+|=AVERAGE(10,7,9,27,2)|11
AVERAGEA||Rata-rata, teks dihitung 0|Rata-rata yang ikut menghitung teks sebagai 0 dan TRUE sebagai 1.|nilai:r!+|=AVERAGEA(A2:A6)|5.6
AVERAGEIF||Rata-rata dengan satu syarat|Rata-rata dari baris yang memenuhi satu syarat.|kolom yang dicek:r;syarat:c;kolom yang dirata-rata:r!?|=AVERAGEIF(B2:B5,"<23000")|14000
AVERAGEIFS||Rata-rata dengan beberapa syarat|Rata-rata dari baris yang memenuhi semua syarat.|kolom yang dirata-rata:r!;kolom syarat 1:r;syarat 1:c;kolom syarat 2:r?;syarat 2:c?;kolom syarat 3:r?;syarat 3:c?|=AVERAGEIFS(B2:B5,B2:B5,">70",B2:B5,"<90")|75
BETA.DIST|2010|Distribusi beta|Peluang atau kepadatan distribusi beta.|x:s;alfa:s;beta:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan};batas bawah:s?;batas atas:s?|=BETA.DIST(2,8,10,TRUE,1,3)|0.6854706
BETA.INV|2010|Kebalikan distribusi beta|Nilai x untuk peluang kumulatif beta tertentu.|peluang:s;alfa:s;beta:s;batas bawah:s?;batas atas:s?|=BETA.INV(0.685470581,8,10,1,3)|2
BINOM.DIST|2010|Distribusi binomial|Peluang mendapat sejumlah sukses dari beberapa percobaan.|banyak sukses:s;banyak percobaan:s;peluang sukses:s;hasil:o{FALSE=tepat sebanyak itu,TRUE=paling banyak sebanyak itu}|=BINOM.DIST(6,10,0.5,FALSE)|0.2050781
BINOM.DIST.RANGE|2013|Peluang binomial di antara dua batas|Peluang banyak sukses berada di antara dua angka.|banyak percobaan:s;peluang sukses:s;sukses minimal:s;sukses maksimal:s?|=BINOM.DIST.RANGE(60,0.75,45,50)|0.524
BINOM.INV|2010|Kebalikan distribusi binomial|Banyak sukses terkecil yang peluang kumulatifnya mencapai batas.|banyak percobaan:s;peluang sukses:s;batas peluang:s|=BINOM.INV(6,0.5,0.75)|4
CHISQ.DIST|2010|Distribusi chi-kuadrat|Peluang kumulatif atau kepadatan chi-kuadrat.|x:s;derajat bebas:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=CHISQ.DIST(0.5,1,TRUE)|0.52049988
CHISQ.DIST.RT|2010|Distribusi chi-kuadrat, ekor kanan|Peluang nilai chi-kuadrat lebih besar dari x.|x:s;derajat bebas:s|=CHISQ.DIST.RT(18.307,10)|0.0500006
CHISQ.INV|2010|Kebalikan chi-kuadrat, ekor kiri|Nilai chi-kuadrat untuk peluang ekor kiri tertentu.|peluang:s;derajat bebas:s|=CHISQ.INV(0.93,1)|3.283020286
CHISQ.INV.RT|2010|Kebalikan chi-kuadrat, ekor kanan|Nilai chi-kuadrat untuk peluang ekor kanan tertentu.|peluang:s;derajat bebas:s|=CHISQ.INV.RT(0.050001,10)|18.306973
CHISQ.TEST|2010|Uji chi-kuadrat|Peluang bahwa data dan nilai harapan memang tidak berbeda.|data asli:r;nilai harapan:r|=CHISQ.TEST({58,35;11,25;10,23},{45.35,47.65;17.56,18.44;16.09,16.91})|0.000308
CONFIDENCE.NORM|2010|Margin kepercayaan, distribusi normal|Jarak dari rata-rata ke batas selang kepercayaan.|tingkat kesalahan:s;simpangan baku:s;banyak data:s|=CONFIDENCE.NORM(0.05,2.5,50)|0.692952
CONFIDENCE.T|2010|Margin kepercayaan, distribusi t|Jarak dari rata-rata ke batas selang kepercayaan untuk data sedikit.|tingkat kesalahan:s;simpangan baku:s;banyak data:s|=CONFIDENCE.T(0.05,1,50)|0.284196855
CORREL||Korelasi dua kolom|Seberapa searah dua kolom angka, dari -1 sampai 1.|kolom pertama:r;kolom kedua:r|=CORREL({3,2,4,5,6},{9,7,12,15,17})|0.997054486
COUNT||Hitung sel berisi angka|Banyak sel yang isinya angka atau tanggal.|rentang:r+|=COUNT(A2:A8)|3
COUNTA||Hitung sel terisi|Banyak sel yang ada isinya.|rentang:r+|=COUNTA(A2:A6)|4
COUNTBLANK||Hitung sel kosong|Banyak sel yang kosong.|rentang:r|=COUNTBLANK(A2:B4)|4
COUNTIF||Hitung dengan satu syarat|Banyak sel yang memenuhi satu syarat.|kolom yang dicek:r;syarat:c|=COUNTIF(A2:A5,"apples")|2
COUNTIFS||Hitung dengan beberapa syarat|Banyak baris yang memenuhi semua syarat.|kolom syarat 1:r;syarat 1:c;kolom syarat 2:r?;syarat 2:c?;kolom syarat 3:r?;syarat 3:c?|=COUNTIFS(A2:A7,"<6",A2:A7,">1")|4
COVARIANCE.P|2010|Kovarian populasi|Kovarian dua kolom kalau datanya seluruh populasi.|kolom pertama:r;kolom kedua:r|=COVARIANCE.P({3,2,4,5,6},{9,7,12,15,17})|5.2
COVARIANCE.S|2010|Kovarian sampel|Kovarian dua kolom kalau datanya hanya sampel.|kolom pertama:r;kolom kedua:r|=COVARIANCE.S({2,4,8},{5,11,12})|9.666666667
DEVSQ||Jumlah kuadrat simpangan|Jumlah dari jarak tiap angka ke rata-rata, dikuadratkan.|angka:r+|=DEVSQ(4,5,8,7,11,4,3)|48
EXPON.DIST|2010|Distribusi eksponensial|Peluang waktu tunggu antar kejadian.|x:s;lambda:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=EXPON.DIST(0.2,10,TRUE)|0.86466472
F.DIST|2010|Distribusi F|Peluang kumulatif atau kepadatan distribusi F.|x:s;derajat bebas 1:s;derajat bebas 2:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=F.DIST(15.2069,6,4,TRUE)|0.99
F.DIST.RT|2010|Distribusi F, ekor kanan|Peluang nilai F lebih besar dari x.|x:s;derajat bebas 1:s;derajat bebas 2:s|=F.DIST.RT(15.2068649,6,4)|0.01
F.INV|2010|Kebalikan distribusi F, ekor kiri|Nilai F untuk peluang ekor kiri tertentu.|peluang:s;derajat bebas 1:s;derajat bebas 2:s|=F.INV(0.01,6,4)|0.10930991
F.INV.RT|2010|Kebalikan distribusi F, ekor kanan|Nilai F untuk peluang ekor kanan tertentu.|peluang:s;derajat bebas 1:s;derajat bebas 2:s|=F.INV.RT(0.01,6,4)|15.20686486
F.TEST|2010|Uji F|Peluang bahwa varian dua kelompok data tidak berbeda.|kelompok pertama:r;kelompok kedua:r|=F.TEST({6,7,9,15,21},{20,28,31,38,40})|0.64831785
FISHER||Transformasi Fisher|Mengubah korelasi supaya bisa diuji dengan distribusi normal.|x:s|=FISHER(0.75)|0.9729551
FISHERINV||Kebalikan transformasi Fisher|Mengembalikan hasil transformasi Fisher jadi korelasi.|y:s|=FISHERINV(0.972955)|0.75
FORECAST||Perkiraan dari garis lurus (versi lama)|Memperkirakan nilai y untuk x baru dari tren garis lurus.|x baru:s;kolom y:r;kolom x:r|=FORECAST(30,{6,7,9,15,21},{20,28,31,38,40})|10.607253
FORECAST.LINEAR|2016|Perkiraan dari garis lurus|Memperkirakan nilai y untuk x baru dari tren garis lurus.|x baru:s;kolom y:r;kolom x:r|=FORECAST.LINEAR(30,{6,7,9,15,21},{20,28,31,38,40})|10.607253
FREQUENCY||Hitung banyak data per rentang|Banyak angka yang jatuh di tiap rentang nilai.|angka:r;batas atas tiap rentang:r|=FREQUENCY({79;85;78;85;50;81;95;88;97},{70;79;89})|1
GAMMA|2013|Fungsi gamma|Perluasan faktorial ke angka desimal.|angka:s|=GAMMA(2.5)|1.329
GAMMA.DIST|2010|Distribusi gamma|Peluang kumulatif atau kepadatan distribusi gamma.|x:s;alfa:s;beta:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=GAMMA.DIST(10.00001131,9,2,TRUE)|0.068094
GAMMA.INV|2010|Kebalikan distribusi gamma|Nilai x untuk peluang kumulatif gamma tertentu.|peluang:s;alfa:s;beta:s|=GAMMA.INV(0.068094,9,2)|10.0000112
GAMMALN||Logaritma fungsi gamma|Logaritma natural dari fungsi gamma.|x:s|=GAMMALN(4)|1.7917595
GAMMALN.PRECISE|2010|Logaritma fungsi gamma, versi teliti|Logaritma natural dari fungsi gamma.|x:s|=GAMMALN.PRECISE(4.5)|2.453736571
GAUSS|2013|Peluang dari rata-rata ke z|Peluang nilai normal baku berada di antara rata-rata dan z.|z:s|=GAUSS(2)|0.47725
GEOMEAN||Rata-rata geometrik|Rata-rata untuk laju pertumbuhan.|angka:r+|=GEOMEAN(4,5,8,7,11,4,3)|5.476987
GROWTH||Perkiraan pertumbuhan eksponensial|Memperkirakan nilai mengikuti kurva eksponensial.|kolom y:r;kolom x:r?;x baru:r?;titik potong:o{=dihitung,FALSE=dipaksa 1}|=GROWTH({33100;47300;69000;102000;150000;220000},{11;12;13;14;15;16})|32618.2
HARMEAN||Rata-rata harmonik|Rata-rata untuk kecepatan atau rasio.|angka:r+|=HARMEAN(4,5,8,7,11,4,3)|5.028376
HYPGEOM.DIST|2010|Distribusi hipergeometrik|Peluang mendapat sejumlah sukses dari sampel yang tidak dikembalikan.|sukses di sampel:s;ukuran sampel:s;sukses di populasi:s;ukuran populasi:s;hasil:o{FALSE=tepat sebanyak itu,TRUE=paling banyak sebanyak itu}|=HYPGEOM.DIST(1,4,8,20,TRUE)|0.4654
INTERCEPT||Titik potong garis tren|Nilai y waktu x sama dengan 0 di garis tren.|kolom y:r;kolom x:r|=INTERCEPT({2,3,9,1,8},{6,5,11,7,5})|0.0483871
KURT||Keruncingan sebaran (kurtosis)|Seberapa runcing sebaran data dibanding distribusi normal.|angka:r+|=KURT(3,4,5,2,3,4,5,6,4,7)|-0.151799637
LARGE||Terbesar ke-n|Angka terbesar urutan ke berapa pun.|angka:r!;urutan ke:s|=LARGE({3,5,3,5,4;4,2,4,6,7},3)|5
LINEST||Statistik garis lurus|Kemiringan dan titik potong garis tren, plus statistiknya kalau diminta.|kolom y:r;kolom x:r?;titik potong:o{TRUE=dihitung,FALSE=dipaksa 0};statistik tambahan:o{FALSE=tidak,TRUE=ya}|=LINEST({1;9;5;7},{0;4;2;3},TRUE,FALSE)|2
LOGEST||Statistik kurva eksponensial|Pengali dan konstanta kurva eksponensial yang paling cocok.|kolom y:r;kolom x:r?;konstanta:o{TRUE=dihitung,FALSE=dipaksa 1};statistik tambahan:o{FALSE=tidak,TRUE=ya}|=LOGEST({33100;47300;69000;102000;150000;220000},{11;12;13;14;15;16},TRUE,FALSE)|1.4633
LOGNORM.DIST|2010|Distribusi lognormal|Peluang untuk data yang logaritmanya berdistribusi normal.|x:s;rata-rata ln(x):s;simpangan baku ln(x):s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=LOGNORM.DIST(4,3.5,1.2,TRUE)|0.0390836
LOGNORM.INV|2010|Kebalikan distribusi lognormal|Nilai x untuk peluang kumulatif lognormal tertentu.|peluang:s;rata-rata ln(x):s;simpangan baku ln(x):s|=LOGNORM.INV(0.039084,3.5,1.2)|4.0000252
MAX||Terbesar|Angka terbesar.|angka:r!+|=MAX(10,7,9,27,2)|27
MAXA||Terbesar, TRUE dan teks ikut dihitung|Angka terbesar dengan TRUE dihitung 1 dan teks dihitung 0.|nilai:r!+|=MAXA(A2:A6)|1
MAXIFS|2019|Terbesar dengan beberapa syarat|Angka terbesar dari baris yang memenuhi semua syarat.|kolom angka:r!;kolom syarat 1:r;syarat 1:c;kolom syarat 2:r?;syarat 2:c?;kolom syarat 3:r?;syarat 3:c?|=MAXIFS(A2:A7,B2:B7,1)|91
MEDIAN||Nilai tengah|Angka yang posisinya di tengah setelah diurutkan.|angka:r!+|=MEDIAN(1,2,3,4,5,6)|3.5
MIN||Terkecil|Angka terkecil.|angka:r!+|=MIN(10,7,9,27,2)|2
MINA||Terkecil, TRUE dan teks ikut dihitung|Angka terkecil dengan TRUE dihitung 1 dan teks dihitung 0.|nilai:r!+|=MINA(A2:A6)|0
MINIFS|2019|Terkecil dengan beberapa syarat|Angka terkecil dari baris yang memenuhi semua syarat.|kolom angka:r!;kolom syarat 1:r;syarat 1:c;kolom syarat 2:r?;syarat 2:c?;kolom syarat 3:r?;syarat 3:c?|=MINIFS(A2:A7,B2:B7,1)|88
MODE.MULT|2010|Semua angka yang paling sering muncul|Daftar angka yang sama-sama paling sering muncul.|angka:r+|=MODE.MULT({1;2;3;4;3;2;1;2;3;5;6;1})|1
MODE.SNGL|2010|Angka yang paling sering muncul|Satu angka yang paling sering muncul.|angka:r!+|=MODE.SNGL({5.6,4,4,3,2,4})|4
NEGBINOM.DIST|2010|Distribusi binomial negatif|Peluang gagal sekian kali sebelum sukses sekian kali.|banyak gagal:s;banyak sukses:s;peluang sukses:s;hasil:o{FALSE=tepat sebanyak itu,TRUE=paling banyak sebanyak itu}|=NEGBINOM.DIST(10,5,0.25,TRUE)|0.3135141
NORM.DIST|2010|Distribusi normal|Peluang kumulatif atau kepadatan distribusi normal.|x:s;rata-rata:s;simpangan baku:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=NORM.DIST(42,40,1.5,TRUE)|0.9087888
NORM.INV|2010|Kebalikan distribusi normal|Nilai x untuk peluang kumulatif normal tertentu.|peluang:s;rata-rata:s;simpangan baku:s|=NORM.INV(0.908789,40,1.5)|42.000002
NORM.S.DIST|2010|Distribusi normal baku|Peluang kumulatif atau kepadatan untuk nilai z.|z:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=NORM.S.DIST(1.333333,TRUE)|0.908788726
NORM.S.INV|2010|Kebalikan distribusi normal baku|Nilai z untuk peluang kumulatif tertentu.|peluang:s|=NORM.S.INV(0.908789)|1.3333347
PEARSON||Korelasi Pearson|Seberapa searah dua kolom angka, dari -1 sampai 1.|kolom x:r;kolom y:r|=PEARSON({9,7,5,3,1},{10,6,1,5,3})|0.699379
PERCENTILE.EXC|2010|Persentil, tanpa ujung 0 dan 1|Angka di posisi persentil tertentu.|angka:r!;persentil (0 sampai 1):s|=PERCENTILE.EXC({1,2,3,6,6,6,7,8,9},0.25)|2.5
PERCENTILE.INC|2010|Persentil|Angka di posisi persentil tertentu.|angka:r!;persentil (0 sampai 1):s|=PERCENTILE.INC({1,3,2,4},0.3)|1.9
PERCENTRANK.EXC|2010|Posisi persen dalam data, tanpa 0 dan 1|Posisi sebuah angka di antara data lain dalam bentuk 0 sampai 1.|angka:r;nilai yang dicari:s;angka penting:s?|=PERCENTRANK.EXC({1,2,3,6,6,6,7,8,9},7)|0.7
PERCENTRANK.INC|2010|Posisi persen dalam data|Posisi sebuah angka di antara data lain dalam bentuk 0 sampai 1.|angka:r;nilai yang dicari:s;angka penting:s?|=PERCENTRANK.INC({13,12,11,8,4,3,2,1,1,1},2)|0.333
PERMUT||Banyak susunan (permutasi)|Banyak cara menyusun sejumlah benda dengan urutan.|jumlah benda:s;yang disusun:s|=PERMUT(100,3)|970200
PERMUTATIONA|2013|Banyak susunan, boleh berulang|Banyak susunan kalau benda yang sama boleh dipakai lagi.|jumlah benda:s;yang disusun:s|=PERMUTATIONA(3,2)|9
PHI|2013|Kepadatan normal baku|Tinggi kurva normal baku di titik x.|x:s|=PHI(0.75)|0.301137432
POISSON.DIST|2010|Distribusi Poisson|Peluang sejumlah kejadian dalam satu periode.|banyak kejadian:s;rata-rata kejadian:s;hasil:o{TRUE=paling banyak sebanyak itu,FALSE=tepat sebanyak itu}|=POISSON.DIST(2,5,TRUE)|0.124652
PROB||Peluang nilai di antara dua batas|Menjumlahkan peluang dari nilai yang ada di antara dua batas.|kolom nilai:r;kolom peluang:r;batas bawah:s;batas atas:s?|=PROB({0,1,2,3},{0.2,0.3,0.1,0.4},1,3)|0.8
QUARTILE.EXC|2010|Kuartil, tanpa ujung|Nilai pembatas seperempat data.|angka:r!;kuartil:o{1=pertama (25%),2=kedua (median),3=ketiga (75%)}|=QUARTILE.EXC({6,7,15,36,39,40,41,42,43,47,49},1)|15
QUARTILE.INC|2010|Kuartil|Nilai pembatas seperempat data.|angka:r!;kuartil:o{1=pertama (25%),0=terkecil,2=kedua (median),3=ketiga (75%),4=terbesar}|=QUARTILE.INC({1,2,4,7,8,9,10,12},1)|3.5
RANK.AVG|2010|Ranking, nilai kembar dirata-rata|Posisi angka di antara yang lain. Nilai kembar dapat ranking rata-rata.|angka:s;dibandingkan dengan:r;urutan:o{0=terbesar jadi nomor 1,1=terkecil jadi nomor 1}|=RANK.AVG(94,B2:B8,0)|4
RANK.EQ|2010|Ranking|Posisi angka di antara yang lain. Nilai kembar dapat ranking sama.|angka:s;dibandingkan dengan:r;urutan:o{0=terbesar jadi nomor 1,1=terkecil jadi nomor 1}|=RANK.EQ(A2,A2:A6,1)|5
RSQ||R kuadrat|Seberapa besar naik turunnya y dijelaskan oleh x.|kolom y:r;kolom x:r|=RSQ({2,3,9,1,8,7,5},{6,5,11,7,5,4,4})|0.05795
SKEW||Kemiringan sebaran sampel|Data condong ke kiri (minus) atau ke kanan (plus).|angka:r+|=SKEW(3,4,5,2,3,4,5,6,4,7)|0.359543
SKEW.P|2013|Kemiringan sebaran populasi|Sama seperti SKEW, untuk data seluruh populasi.|angka:r+|=SKEW.P(3,4,5,2,3,4,5,6,4,7)|0.303193
SLOPE||Kemiringan garis tren|Berapa y naik setiap x naik 1.|kolom y:r;kolom x:r|=SLOPE({2,3,9,1,8,7,5},{6,5,11,7,5,4,4})|0.305556
SMALL||Terkecil ke-n|Angka terkecil urutan ke berapa pun.|angka:r!;urutan ke:s|=SMALL({3,4,5,2,3,4,6,4,7},4)|4
STANDARDIZE||Nilai baku (z)|Jarak angka dari rata-rata dalam satuan simpangan baku.|angka:s;rata-rata:s;simpangan baku:s|=STANDARDIZE(42,40,1.5)|1.333333333
STDEV.P|2010|Simpangan baku populasi|Seberapa tersebar data kalau datanya lengkap semua.|angka:r+|=STDEV.P(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|26.05455814
STDEV.S|2010|Simpangan baku sampel|Seberapa tersebar data kalau datanya hanya sampel.|angka:r+|=STDEV.S(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|27.46391572
STDEVA||Simpangan baku sampel, teks dihitung 0|Simpangan baku yang ikut menghitung teks dan TRUE atau FALSE.|nilai:r+|=STDEVA(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|27.46391572
STDEVPA||Simpangan baku populasi, teks dihitung 0|Simpangan baku populasi yang ikut menghitung teks dan TRUE atau FALSE.|nilai:r+|=STDEVPA(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|26.05455814
STEYX||Kesalahan baku perkiraan|Rata-rata meleset perkiraan y dari garis tren.|kolom y:r;kolom x:r|=STEYX({2,3,9,1,8,7,5},{6,5,11,7,5,4,4})|3.305719
T.DIST|2010|Distribusi t, ekor kiri|Peluang kumulatif atau kepadatan distribusi t.|x:s;derajat bebas:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=T.DIST(60,1,TRUE)|0.99469533
T.DIST.2T|2010|Distribusi t, dua ekor|Peluang dua arah dari distribusi t.|x:s;derajat bebas:s|=T.DIST.2T(1.959999998,60)|0.054645
T.DIST.RT|2010|Distribusi t, ekor kanan|Peluang nilai t lebih besar dari x.|x:s;derajat bebas:s|=T.DIST.RT(1.959999998,60)|0.027322
T.INV|2010|Kebalikan distribusi t, ekor kiri|Nilai t untuk peluang ekor kiri tertentu.|peluang:s;derajat bebas:s|=T.INV(0.75,2)|0.8164966
T.INV.2T|2010|Kebalikan distribusi t, dua ekor|Nilai t untuk peluang dua ekor tertentu.|peluang:s;derajat bebas:s|=T.INV.2T(0.546449,60)|0.606533
T.TEST|2010|Uji t dua kelompok|Peluang bahwa rata-rata dua kelompok tidak berbeda.|kelompok pertama:r;kelompok kedua:r;arah:o{2=dua ekor,1=satu ekor};jenis:o{1=berpasangan,2=varian sama,3=varian beda}|=T.TEST({3,4,5,8,9,1,2,4,5},{6,19,3,2,14,4,5,17,1},2,1)|0.196016
TREND||Perkiraan garis lurus untuk banyak nilai|Memperkirakan beberapa nilai sekaligus dari tren garis lurus.|kolom y:r;kolom x:r?;x baru:r?;titik potong:o{=dihitung,FALSE=dipaksa 0}|=TREND({1;9;5;7},{0;4;2;3})|1
TRIMMEAN||Rata-rata tanpa nilai ujung|Rata-rata setelah sebagian nilai terbesar dan terkecil dibuang.|angka:r!;bagian yang dibuang (0 sampai 1):s|=TRIMMEAN({4,5,6,7,2,3,4,5,1,2,3},0.2)|3.778
VAR.P|2010|Varian populasi|Varian kalau datanya lengkap semua.|angka:r+|=VAR.P(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|678.84
VAR.S|2010|Varian sampel|Varian kalau datanya hanya sampel.|angka:r+|=VAR.S(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|754.2666667
VARA||Varian sampel, teks dihitung 0|Varian yang ikut menghitung teks dan TRUE atau FALSE.|nilai:r+|=VARA(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|754.2666667
VARPA||Varian populasi, teks dihitung 0|Varian populasi yang ikut menghitung teks dan TRUE atau FALSE.|nilai:r+|=VARPA(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|678.84
WEIBULL.DIST|2010|Distribusi Weibull|Peluang umur pakai atau waktu sampai rusak.|x:s;alfa:s;beta:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=WEIBULL.DIST(105,20,100,TRUE)|0.929581
Z.TEST|2010|Uji z|Peluang rata-rata sampel lebih besar dari nilai yang diuji.|angka:r;nilai yang diuji:s;simpangan baku:s?|=Z.TEST({3,6,7,8,6,5,4,2,1,9},4)|0.090574
`;
