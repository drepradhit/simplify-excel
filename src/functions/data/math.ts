export default String.raw`
ABS||Buang tanda minus|Mengubah angka negatif jadi positif.|angka:s!|=ABS(-2)|2
ACOS||Arc cosinus|Sudut dalam radian yang cosinusnya sama dengan angka ini.|angka:s|=ACOS(-0.5)|2.094395102
ACOSH||Arc cosinus hiperbolik|Kebalikan dari cosinus hiperbolik.|angka:s|=ACOSH(10)|2.9932228
ACOT|2013|Arc cotangen|Sudut dalam radian yang cotangennya sama dengan angka ini.|angka:s|=ACOT(2)|0.4636
ACOTH|2013|Arc cotangen hiperbolik|Kebalikan dari cotangen hiperbolik.|angka:s|=ACOTH(6)|0.168
AGGREGATE|2010|Hitung sambil melewati error atau baris tersembunyi|Menjumlah, merata-rata, dan lain-lain tanpa terganggu sel error.|hitungan:o{9=jumlah,1=rata-rata,2=banyak angka,3=banyak sel terisi,4=terbesar,5=terkecil,6=perkalian,7=simpangan baku sampel,8=simpangan baku populasi,10=varian sampel,11=varian populasi,12=median,13=modus,14=terbesar ke-n,15=terkecil ke-n};yang dilewati:o{6=sel error,5=baris tersembunyi,7=baris tersembunyi dan sel error,4=tidak ada};angka:r!;urutan ke-n:s?|=AGGREGATE(4,6,A1:A11)|96
ARABIC|2013|Angka Romawi ke angka biasa|Mengubah LVII jadi 57.|angka Romawi:s|=ARABIC("LVII")|57
ASIN||Arc sinus|Sudut dalam radian yang sinusnya sama dengan angka ini.|angka:s|=ASIN(-0.5)|-0.523598776
ASINH||Arc sinus hiperbolik|Kebalikan dari sinus hiperbolik.|angka:s|=ASINH(-2.5)|-1.647231146
ATAN||Arc tangen|Sudut dalam radian yang tangennya sama dengan angka ini.|angka:s|=ATAN(1)|0.785398163
ATAN2||Arc tangen dari titik x dan y|Sudut dalam radian dari sumbu x ke titik (x, y).|x:s;y:s|=ATAN2(-1,-1)|-2.35619449
ATANH||Arc tangen hiperbolik|Kebalikan dari tangen hiperbolik.|angka:s|=ATANH(0.76159416)|1.00000001
BASE|2013|Ubah angka ke basis lain|Mengubah angka desimal jadi biner, oktal, heksadesimal, atau basis 2 sampai 36.|angka:s;basis:s;panjang minimal:s?|=BASE(15,2,10)|"0000001111"
CEILING||Bulatkan ke atas ke kelipatan|Membulatkan menjauhi nol ke kelipatan terdekat.|angka:s!;kelipatan:s|=CEILING(2.5,1)|3
CEILING.MATH|2013|Bulatkan ke atas ke kelipatan, dengan arah untuk angka minus|Membulatkan ke atas ke bilangan bulat atau kelipatan terdekat.|angka:s!;kelipatan:s?;arah angka minus:o{=mendekati nol,1=menjauhi nol}|=CEILING.MATH(24.3,5)|25
CEILING.PRECISE|2010|Bulatkan ke atas ke kelipatan, tanda diabaikan|Selalu membulatkan ke atas, termasuk untuk angka minus.|angka:s!;kelipatan:s?|=CEILING.PRECISE(-4.1,2)|-4
COMBIN||Banyak kombinasi|Banyak cara memilih sejumlah benda tanpa memperhatikan urutan.|jumlah benda:s;yang dipilih:s|=COMBIN(8,2)|28
COMBINA|2013|Banyak kombinasi, boleh berulang|Banyak cara memilih kalau benda yang sama boleh dipilih lagi.|jumlah benda:s;yang dipilih:s|=COMBINA(4,3)|20
COS||Cosinus|Cosinus dari sudut dalam radian.|sudut (radian):s|=COS(1.047)|0.5001711
COSH||Cosinus hiperbolik|Cosinus hiperbolik dari sebuah angka.|angka:s|=COSH(4)|27.308233
COT|2013|Cotangen|Cotangen dari sudut dalam radian.|sudut (radian):s|=COT(30)|-0.156
COTH|2013|Cotangen hiperbolik|Cotangen hiperbolik dari sebuah angka.|angka:s|=COTH(2)|1.0373
CSC|2013|Cosecan|Cosecan dari sudut dalam radian.|sudut (radian):s|=CSC(15)|1.538
CSCH|2013|Cosecan hiperbolik|Cosecan hiperbolik dari sebuah angka.|angka:s|=CSCH(1.5)|0.4696
DECIMAL|2013|Ubah basis lain ke desimal|Mengubah teks angka berbasis 2 sampai 36 jadi angka biasa.|teks angka:s;basis:s|=DECIMAL("FF",16)|255
DEGREES||Radian ke derajat|Mengubah sudut dari radian ke derajat.|sudut (radian):s|=DEGREES(PI())|180
EVEN||Bulatkan ke genap|Membulatkan menjauhi nol ke bilangan genap terdekat.|angka:s|=EVEN(1.5)|2
EXP||Pangkat bilangan e|Menghitung e (2,718...) pangkat angka ini.|pangkat:s|=EXP(1)|2.71828183
FACT||Faktorial|Mengalikan 1 x 2 x 3 sampai angka ini.|angka:s|=FACT(5)|120
FACTDOUBLE||Faktorial ganda|Mengalikan angka dengan langkah turun dua, misalnya 7 x 5 x 3 x 1.|angka:s|=FACTDOUBLE(7)|105
FLOOR||Bulatkan ke bawah ke kelipatan|Membulatkan mendekati nol ke kelipatan terdekat.|angka:s!;kelipatan:s|=FLOOR(3.7,2)|2
FLOOR.MATH|2013|Bulatkan ke bawah ke kelipatan, dengan arah untuk angka minus|Membulatkan ke bawah ke bilangan bulat atau kelipatan terdekat.|angka:s!;kelipatan:s?;arah angka minus:o{=menjauhi nol,1=mendekati nol}|=FLOOR.MATH(24.3,5)|20
FLOOR.PRECISE|2010|Bulatkan ke bawah ke kelipatan, tanda diabaikan|Selalu membulatkan ke bawah, termasuk untuk angka minus.|angka:s!;kelipatan:s?|=FLOOR.PRECISE(-3.2,-1)|-4
GCD||Faktor persekutuan terbesar (FPB)|Bilangan terbesar yang bisa membagi semua angka tanpa sisa.|angka:r+|=GCD(24,36)|12
INT||Ambil bilangan bulatnya|Membulatkan ke bawah ke bilangan bulat.|angka:s|=INT(-8.9)|-9
ISO.CEILING|2010|Bulatkan ke atas, aturan ISO|Selalu membulatkan ke atas ke kelipatan terdekat, apa pun tandanya.|angka:s!;kelipatan:s?|=ISO.CEILING(4.3,2)|6
LCM||Kelipatan persekutuan terkecil (KPK)|Bilangan terkecil yang habis dibagi semua angka.|angka:r+|=LCM(24,36)|72
LET|2021|Beri nama ke hasil antara di dalam rumus|Menyimpan hitungan dengan nama supaya rumus panjang lebih mudah dibaca.|x|=LET(x,5,SUM(x,1))|6
LN||Logaritma natural|Logaritma berbasis e.|angka:s|=LN(86)|4.4543473
LOG||Logaritma|Logaritma dengan basis pilihan. Kalau kosong, basisnya 10.|angka:s;basis:s?|=LOG(8,2)|3
LOG10||Logaritma basis 10|Logaritma berbasis 10.|angka:s|=LOG10(86)|1.934498451
MDETERM||Determinan matriks|Menghitung determinan dari rentang persegi berisi angka.|matriks:r|=MDETERM({3,6,1;1,1,0;3,10,2})|1
MINVERSE||Kebalikan matriks|Menghitung matriks kebalikan dari rentang persegi.|matriks:r|=MINVERSE({4,-1;2,0})|0
MMULT||Kalikan dua matriks|Mengalikan dua rentang dengan aturan perkalian matriks.|matriks pertama:r;matriks kedua:r|=MMULT({1,3;7,2},{2,0;0,2})|2
MOD||Sisa bagi|Sisa setelah angka dibagi pembaginya.|angka:s;pembagi:s|=MOD(3,2)|1
MROUND||Bulatkan ke kelipatan terdekat|Membulatkan ke kelipatan yang paling dekat, bisa naik atau turun.|angka:s!;kelipatan:s|=MROUND(10,3)|9
MULTINOMIAL||Koefisien multinomial|Faktorial dari jumlah angka dibagi hasil kali faktorial tiap angka.|angka:r+|=MULTINOMIAL(2,3,4)|1260
MUNIT|2013|Matriks identitas|Membuat tabel angka 1 di garis diagonal dan 0 di sisanya.|ukuran:s|=MUNIT(3)|1
ODD||Bulatkan ke ganjil|Membulatkan menjauhi nol ke bilangan ganjil terdekat.|angka:s|=ODD(1.5)|3
PI||Nilai pi|Angka 3,14159265358979.||=PI()|3.141592654
POWER||Pangkat|Angka dipangkatkan.|angka:s;pangkat:s|=POWER(5,2)|25
PRODUCT||Kalikan semua angka|Mengalikan semua angka di rentang.|angka:r+|=PRODUCT(5,15,30,2)|4500
QUOTIENT||Hasil bagi tanpa sisa|Membagi lalu membuang bagian desimalnya.|angka:s;pembagi:s|=QUOTIENT(5,2)|2
RADIANS||Derajat ke radian|Mengubah sudut dari derajat ke radian.|sudut (derajat):s|=RADIANS(270)|4.712389
RAND||Angka acak 0 sampai 1|Angka acak baru setiap file dihitung ulang.||=RAND()|~
RANDARRAY|2021|Tabel angka acak|Mengisi beberapa baris dan kolom sekaligus dengan angka acak.|banyak baris:s?;banyak kolom:s?;terkecil:s?;terbesar:s?;jenis angka:o{FALSE=boleh desimal,TRUE=bulat}|=RANDARRAY(2,2,5,5,TRUE)|5
RANDBETWEEN||Angka bulat acak|Angka bulat acak di antara dua batas.|terkecil:s;terbesar:s|=RANDBETWEEN(7,7)|7
ROMAN||Angka biasa ke Romawi|Mengubah 499 jadi CDXCIX.|angka:s;gaya:o{0=klasik,1=lebih ringkas,2=ringkas 2,3=ringkas 3,4=paling ringkas}|=ROMAN(499,0)|"CDXCIX"
ROUND||Bulatkan|Membulatkan ke sejumlah angka di belakang koma.|angka:s!;angka di belakang koma:s|=ROUND(2.15,1)|2.2
ROUNDDOWN||Bulatkan ke bawah|Membulatkan mendekati nol.|angka:s!;angka di belakang koma:s|=ROUNDDOWN(3.14159,3)|3.141
ROUNDUP||Bulatkan ke atas|Membulatkan menjauhi nol.|angka:s!;angka di belakang koma:s|=ROUNDUP(3.2,0)|4
SEC|2013|Secan|Secan dari sudut dalam radian.|sudut (radian):s|=SEC(45)|1.90359
SECH|2013|Secan hiperbolik|Secan hiperbolik dari sebuah angka.|angka:s|=SECH(5)|0.013475
SEQUENCE|2021|Buat deret angka|Mengisi beberapa baris dan kolom dengan angka berurutan.|banyak baris:s;banyak kolom:s?;mulai dari:s?;selisih:s?|=SEQUENCE(4,5,3)|3
SERIESSUM||Jumlah deret pangkat|Menjumlahkan deret pangkat dari koefisien yang diberikan.|x:s;pangkat awal:s;kenaikan pangkat:s;koefisien:r|=SERIESSUM(2,0,1,{1,2,3})|17
SIGN||Tanda angka|Hasilnya 1 untuk positif, 0 untuk nol, dan -1 untuk negatif.|angka:s|=SIGN(-0.00001)|-1
SIN||Sinus|Sinus dari sudut dalam radian.|sudut (radian):s|=SIN(PI()/2)|1
SINH||Sinus hiperbolik|Sinus hiperbolik dari sebuah angka.|angka:s|=SINH(1)|1.175201194
SQRT||Akar kuadrat|Akar kuadrat dari angka positif.|angka:s|=SQRT(16)|4
SQRTPI||Akar dari angka kali pi|Akar kuadrat dari angka yang dikalikan pi.|angka:s|=SQRTPI(2)|2.506628
SUBTOTAL||Subtotal yang mengikuti filter|Menghitung hanya baris yang tampil waktu tabel difilter.|hitungan:o{9=jumlah,1=rata-rata,2=banyak angka,3=banyak sel terisi,4=terbesar,5=terkecil,6=perkalian,7=simpangan baku sampel,8=simpangan baku populasi,10=varian sampel,11=varian populasi,109=jumlah tanpa baris yang disembunyikan manual,101=rata-rata tanpa baris yang disembunyikan manual,103=banyak sel terisi tanpa baris yang disembunyikan manual};angka:r!+|=SUBTOTAL(9,A2:A5)|303
SUM||Jumlahkan|Menjumlahkan semua angka.|angka:r!+|=SUM(3,2)|5
SUMIF||Jumlahkan dengan satu syarat|Menjumlahkan baris yang memenuhi satu syarat.|kolom yang dicek:r;syarat:c;kolom yang dijumlah:r!?|=SUMIF(A2:A5,">160000",B2:B5)|63000
SUMIFS||Jumlahkan dengan beberapa syarat|Menjumlahkan baris yang memenuhi semua syarat.|kolom yang dijumlah:r!;kolom syarat 1:r;syarat 1:c;kolom syarat 2:r?;syarat 2:c?;kolom syarat 3:r?;syarat 3:c?|=SUMIFS(A2:A9,B2:B9,"=A*",C2:C9,"Tom")|20
SUMPRODUCT||Kalikan lalu jumlahkan|Mengalikan angka yang sebaris di beberapa kolom, lalu menjumlahkan hasilnya.|kolom angka:r+|=SUMPRODUCT({3,4;8,6;1,9},{2,7;6,7;5,3})|156
SUMSQ||Jumlah kuadrat|Mengkuadratkan tiap angka lalu menjumlahkannya.|angka:r+|=SUMSQ(3,4)|25
SUMX2MY2||Jumlah selisih kuadrat|Jumlah dari x kuadrat dikurangi y kuadrat.|kolom x:r;kolom y:r|=SUMX2MY2({2,3,9,1,8,7,5},{6,5,11,7,5,4,4})|-55
SUMX2PY2||Jumlah dari jumlah kuadrat|Jumlah dari x kuadrat ditambah y kuadrat.|kolom x:r;kolom y:r|=SUMX2PY2({2,3,9,1,8,7,5},{6,5,11,7,5,4,4})|521
SUMXMY2||Jumlah kuadrat selisih|Jumlah dari selisih x dan y yang dikuadratkan.|kolom x:r;kolom y:r|=SUMXMY2({2,3,9,1,8,7,5},{6,5,11,7,5,4,4})|79
TAN||Tangen|Tangen dari sudut dalam radian.|sudut (radian):s|=TAN(0.785)|0.99920
TANH||Tangen hiperbolik|Tangen hiperbolik dari sebuah angka.|angka:s|=TANH(0.5)|0.462117
TRUNC||Potong desimal|Membuang angka di belakang koma tanpa membulatkan.|angka:s!;angka di belakang koma:s?|=TRUNC(8.9)|8
`;
