export default String.raw`
ARRAYTOTEXT|2021|Jadikan rentang satu teks|Menyambung semua isi rentang jadi satu teks.|rentang:r;gaya:o{0=ringkas,1=lengkap dengan tanda kutip}|=ARRAYTOTEXT({1,2,3},0)|"1, 2, 3"
ASC||Huruf lebar jadi huruf biasa|Mengubah huruf lebar (teks Asia Timur) jadi huruf biasa.|teks:s|=ASC("ＥＸＣＥＬ")|"EXCEL"
BAHTTEXT||Angka jadi teks baht|Menulis angka dalam bahasa Thai dengan akhiran baht.|angka:s|=BAHTTEXT(1234)|"หนึ่งพันสองร้อยสามสิบสี่บาทถ้วน"
CHAR||Huruf dari kode angka|Kode 10 adalah pindah baris, 65 adalah huruf A.|kode:s|=CHAR(65)|"A"
CLEAN||Buang karakter tak terlihat|Membuang karakter yang tidak bisa dicetak.|teks:s|=CLEAN("a"&CHAR(7)&"b")|"ab"
CODE||Kode angka dari huruf|Kode dari huruf pertama di teks.|teks:s|=CODE("A")|65
CONCAT|2019|Gabung isi banyak sel|Menyambung semua teks dari sel atau rentang tanpa pemisah.|teks:s+|=CONCAT("Excel"," ","2019")|"Excel 2019"
CONCATENATE||Gabung teks|Versi lama dari CONCAT. Tiap sel harus disebut satu per satu.|teks:s+|=CONCATENATE("Budi"," ","Santoso")|"Budi Santoso"
DBCS||Huruf biasa jadi huruf lebar|Mengubah huruf biasa jadi huruf lebar (teks Asia Timur).|teks:s|=DBCS("EXCEL")|"ＥＸＣＥＬ"
DOLLAR||Angka jadi teks mata uang|Menulis angka dengan simbol mata uang sesuai setelan komputer.|angka:s;angka di belakang koma:s?|=DOLLAR(1234.567,2)|"$1,234.57"
EXACT||Dua teks persis sama?|Membandingkan dua teks, besar kecil huruf ikut dihitung.|teks pertama:s;teks kedua:s|=EXACT("Kata","kata")|FALSE
FIND||Posisi teks, huruf besar dan kecil dibedakan|Posisi teks yang dicari di dalam teks lain.|yang dicari:s;di dalam teks:s;mulai dari huruf ke:s?|=FIND("M","Miriam McGovern",3)|8
FINDB||Posisi teks dalam byte|Seperti FIND, tapi menghitung byte untuk teks Asia Timur.|yang dicari:s;di dalam teks:s;mulai dari byte ke:s?|=FINDB("M","Miriam McGovern")|1
FIXED||Angka jadi teks dengan desimal tetap|Membulatkan angka lalu menjadikannya teks.|angka:s;angka di belakang koma:s?;pemisah ribuan:o{FALSE=dipakai,TRUE=tidak dipakai}|=FIXED(1234.567,1,FALSE)|"1,234.6"
LEFT||Ambil huruf dari kiri|Mengambil sejumlah huruf dari depan teks.|teks:s;banyak huruf:s?|=LEFT("Sale Price",4)|"Sale"
LEFTB||Ambil byte dari kiri|Seperti LEFT, tapi menghitung byte untuk teks Asia Timur.|teks:s;banyak byte:s?|=LEFTB("Sale Price",4)|"Sale"
LEN||Hitung panjang teks|Banyak huruf termasuk spasi.|teks:s|=LEN("Phoenix, AZ")|11
LENB||Hitung panjang teks dalam byte|Banyak byte di dalam teks.|teks:s|=LENB("Phoenix, AZ")|11
LOWER||Jadikan huruf kecil semua|Mengubah semua huruf jadi huruf kecil.|teks:s|=LOWER("E. E. Cummings")|"e. e. cummings"
MID||Ambil huruf dari tengah|Mengambil sejumlah huruf mulai dari posisi tertentu.|teks:s;mulai dari huruf ke:s;banyak huruf:s|=MID("Fluid Flow",1,5)|"Fluid"
MIDB||Ambil byte dari tengah|Seperti MID, tapi menghitung byte untuk teks Asia Timur.|teks:s;mulai dari byte ke:s;banyak byte:s|=MIDB("Fluid Flow",7,20)|"Flow"
NUMBERVALUE|2013|Teks jadi angka dengan pemisah tertentu|Membaca teks angka dengan tanda desimal dan ribuan yang disebutkan.|teks:s;tanda desimal:s?;tanda ribuan:s?|=NUMBERVALUE("2.500,27",",",".")|2500.27
PROPER||Huruf besar di awal kata|Membuat huruf pertama tiap kata jadi besar.|teks:s|=PROPER("this is a TITLE")|"This Is A Title"
REGEXEXTRACT|365|Ambil bagian teks dengan pola|Mengambil bagian teks yang cocok dengan pola regex.|teks:s;pola:s|=REGEXEXTRACT("Order 1234 selesai","[0-9]+")|"1234"
REGEXREPLACE|365|Ganti bagian teks dengan pola|Mengganti bagian teks yang cocok dengan pola regex.|teks:s;pola:s;pengganti:s|=REGEXREPLACE("555-1234","[0-9]","*")|"***-****"
REGEXTEST|365|Teks cocok dengan pola?|Hasilnya TRUE kalau ada bagian teks yang cocok dengan pola regex.|teks:s;pola:s|=REGEXTEST("alfalfa","a")|TRUE
REPLACE||Ganti huruf di posisi tertentu|Mengganti sejumlah huruf mulai dari posisi tertentu.|teks:s;mulai dari huruf ke:s;banyak huruf:s;pengganti:s|=REPLACE("abcdefghijk",6,5,"*")|"abcde*k"
REPLACEB||Ganti byte di posisi tertentu|Seperti REPLACE, tapi menghitung byte untuk teks Asia Timur.|teks:s;mulai dari byte ke:s;banyak byte:s;pengganti:s|=REPLACEB("2009",3,2,"10")|"2010"
REPT||Ulangi teks|Menulis teks yang sama beberapa kali.|teks:s;berapa kali:s|=REPT("*-",3)|"*-*-*-"
RIGHT||Ambil huruf dari kanan|Mengambil sejumlah huruf dari belakang teks.|teks:s;banyak huruf:s?|=RIGHT("Sale Price",5)|"Price"
RIGHTB||Ambil byte dari kanan|Seperti RIGHT, tapi menghitung byte untuk teks Asia Timur.|teks:s;banyak byte:s?|=RIGHTB("Sale Price",5)|"Price"
SEARCH||Posisi teks, huruf besar dan kecil dianggap sama|Posisi teks yang dicari. Tanda * dan ? boleh dipakai.|yang dicari:s;di dalam teks:s;mulai dari huruf ke:s?|=SEARCH("e","Statements",6)|7
SEARCHB||Posisi teks dalam byte, besar kecil dianggap sama|Seperti SEARCH, tapi menghitung byte untuk teks Asia Timur.|yang dicari:s;di dalam teks:s;mulai dari byte ke:s?|=SEARCHB("margin","Profit Margin")|8
SUBSTITUTE||Ganti teks|Mengganti teks tertentu dengan teks lain.|teks:s;yang diganti:s;pengganti:s;hanya yang ke:s?|=SUBSTITUTE("Quarter 1, 2011","1","2",3)|"Quarter 1, 2012"
T||Ambil hanya kalau teks|Menampilkan isi sel kalau isinya teks, dan kosong kalau bukan.|nilai:s|=T("Rainfall")|"Rainfall"
TEXT||Angka atau tanggal jadi teks dengan format|Menulis angka atau tanggal sebagai teks dengan format pilihan.|nilai:s;format:s|=TEXT(1234.567,"#,##0.00")|"1,234.57"
TEXTAFTER|2024|Ambil teks setelah tanda|Mengambil bagian teks sesudah tanda pemisah.|teks:s;tanda pemisah:s;yang ke:s?;huruf besar dan kecil:o{0=dibedakan,1=dianggap sama}|=TEXTAFTER("Red riding hood","riding ",1,0)|"hood"
TEXTBEFORE|2024|Ambil teks sebelum tanda|Mengambil bagian teks sebelum tanda pemisah.|teks:s;tanda pemisah:s;yang ke:s?;huruf besar dan kecil:o{0=dibedakan,1=dianggap sama}|=TEXTBEFORE("Red riding hood"," hood",1,0)|"Red riding"
TEXTJOIN|2019|Gabung teks dengan pemisah|Menyambung beberapa sel atau rentang dengan pemisah di antaranya.|pemisah:s;sel kosong:o{TRUE=dilewati,FALSE=ikut digabung};teks:s+|=TEXTJOIN(", ",TRUE,"Dolar","Euro","Yen")|"Dolar, Euro, Yen"
TEXTSPLIT|2024|Pecah teks ke beberapa sel|Memecah teks ke kolom atau baris berdasarkan tanda pemisah.|teks:s;pemisah kolom:s;pemisah baris:s?;bagian kosong:o{FALSE=ditampilkan,TRUE=dilewati}|=TEXTSPLIT("a-b-c","-",,FALSE)|"a"
TRIM||Buang spasi berlebih|Membuang spasi di depan, di belakang, dan spasi dobel.|teks:s|=TRIM(" First Quarter  Earnings ")|"First Quarter Earnings"
UNICHAR|2013|Karakter dari kode Unicode|Kode 66 adalah huruf B.|kode:s|=UNICHAR(66)|"B"
UNICODE|2013|Kode Unicode dari huruf|Kode Unicode dari huruf pertama di teks.|teks:s|=UNICODE("B")|66
UPPER||Jadikan huruf besar semua|Mengubah semua huruf jadi huruf besar.|teks:s|=UPPER("bandung")|"BANDUNG"
VALUE||Teks jadi angka|Mengubah teks yang bentuknya angka jadi angka.|teks:s|=VALUE("$1,000")|1000
VALUETOTEXT|2021|Nilai jadi teks|Mengubah nilai apa pun jadi teks.|nilai:s;gaya:o{0=ringkas,1=teks diberi tanda kutip}|=VALUETOTEXT("Halo",1)|"""Halo"""
`;
