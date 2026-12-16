const WEEKEND = 'o{1=Sabtu dan Minggu,11=Minggu saja,17=Sabtu saja,16=Jumat saja,7=Jumat dan Sabtu,2=Minggu dan Senin,3=Senin dan Selasa,4=Selasa dan Rabu,5=Rabu dan Kamis,6=Kamis dan Jumat,12=Senin saja,13=Selasa saja,14=Rabu saja,15=Kamis saja}';
export default String.raw`
DATE||Susun tanggal dari tahun, bulan, hari|Menggabung tiga angka jadi satu tanggal.|tahun:s;bulan:s;hari:s|=DATE(2008,1,1)|39448
DATEDIF||Selisih dua tanggal|Selisih dalam tahun, bulan, atau hari.|tanggal awal:s;tanggal akhir:s;satuan:o{"Y"=tahun penuh,"M"=bulan penuh,"D"=hari,"YM"=sisa bulan setelah tahun,"MD"=sisa hari setelah bulan,"YD"=sisa hari setelah tahun}|=DATEDIF(DATE(2001,6,1),DATE(2002,8,15),"D")|440
DATEVALUE||Teks jadi tanggal|Mengubah teks tanggal jadi tanggal yang bisa dihitung.|teks tanggal:s|=DATEVALUE("2011/02/23")|40597
DAY||Ambil hari|Angka tanggal 1 sampai 31.|tanggal:s|=DAY(DATE(2011,4,15))|15
DAYS|2013|Banyak hari di antara dua tanggal|Tanggal akhir dikurangi tanggal awal.|tanggal akhir:s;tanggal awal:s|=DAYS(DATE(2021,3,15),DATE(2021,2,1))|42
DAYS360||Selisih hari dengan setahun 360 hari|Dipakai di akuntansi yang menghitung tiap bulan 30 hari.|tanggal awal:s;tanggal akhir:s;cara:o{FALSE=Amerika,TRUE=Eropa}|=DAYS360(DATE(2011,1,1),DATE(2011,12,31),FALSE)|360
EDATE||Geser tanggal beberapa bulan|Tanggal yang sama beberapa bulan lagi. Angka minus untuk mundur.|tanggal:s;banyak bulan:s|=EDATE(DATE(2011,1,15),1)|40589
EOMONTH||Tanggal terakhir di bulan|Hari terakhir dari bulan ini atau beberapa bulan lagi.|tanggal:s;banyak bulan:s|=EOMONTH(DATE(2011,1,1),1)|40602
HOUR||Ambil jam|Angka jam 0 sampai 23.|waktu:s|=HOUR(0.75)|18
ISOWEEKNUM|2013|Nomor minggu ISO|Nomor minggu dalam setahun menurut aturan ISO.|tanggal:s|=ISOWEEKNUM(DATE(2012,3,9))|10
MINUTE||Ambil menit|Angka menit 0 sampai 59.|waktu:s|=MINUTE(TIME(12,45,0))|45
MONTH||Ambil bulan|Angka bulan 1 sampai 12.|tanggal:s|=MONTH(DATE(2011,4,15))|4
NETWORKDAYS||Hitung hari kerja|Banyak hari kerja di antara dua tanggal, Sabtu dan Minggu tidak dihitung.|tanggal awal:s;tanggal akhir:s;tanggal libur:r?|=NETWORKDAYS(DATE(2012,10,1),DATE(2013,3,1))|110
NETWORKDAYS.INTL|2010|Hitung hari kerja dengan akhir pekan sendiri|Banyak hari kerja dengan pilihan hari libur mingguan.|tanggal awal:s;tanggal akhir:s;hari libur mingguan:${WEEKEND};tanggal libur:r?|=NETWORKDAYS.INTL(DATE(2006,1,1),DATE(2006,1,31),1)|22
NOW||Tanggal dan jam sekarang|Selalu berubah mengikuti jam komputer.||=NOW()|~
SECOND||Ambil detik|Angka detik 0 sampai 59.|waktu:s|=SECOND(TIME(4,48,18))|18
TIME||Susun jam dari jam, menit, detik|Menggabung tiga angka jadi satu waktu.|jam:s;menit:s;detik:s|=TIME(12,0,0)|0.5
TIMEVALUE||Teks jadi jam|Mengubah teks jam jadi waktu yang bisa dihitung.|teks jam:s|=TIMEVALUE("2:24 AM")|0.10
TODAY||Tanggal hari ini|Selalu berubah mengikuti tanggal komputer.||=TODAY()|~
WEEKDAY||Nomor hari dalam seminggu|Angka 1 sampai 7 untuk hari dari sebuah tanggal.|tanggal:s;hitungan mulai dari:o{2=Senin jadi 1,1=Minggu jadi 1,3=Senin jadi 0}|=WEEKDAY(DATE(2008,2,14),2)|4
WEEKNUM||Nomor minggu dalam setahun|Minggu ke berapa sebuah tanggal.|tanggal:s;awal minggu:o{1=Minggu,2=Senin,21=Senin (aturan ISO)}|=WEEKNUM(DATE(2012,3,9),2)|11
WORKDAY||Tanggal setelah sekian hari kerja|Maju atau mundur sejumlah hari kerja, Sabtu dan Minggu dilewati.|tanggal awal:s;banyak hari kerja:s;tanggal libur:r?|=WORKDAY(DATE(2008,10,1),151)|39933
WORKDAY.INTL|2010|Tanggal setelah sekian hari kerja, akhir pekan sendiri|Maju atau mundur sejumlah hari kerja dengan pilihan hari libur mingguan.|tanggal awal:s;banyak hari kerja:s;hari libur mingguan:${WEEKEND};tanggal libur:r?|=WORKDAY.INTL(DATE(2012,1,1),90,11)|41013
YEAR||Ambil tahun|Angka tahun dari tanggal.|tanggal:s|=YEAR(DATE(2008,7,5))|2008
YEARFRAC||Selisih tahun dalam desimal|Bagian dari setahun di antara dua tanggal.|tanggal awal:s;tanggal akhir:s;cara hitung hari:o{0=30/360 Amerika,1=sebenarnya,2=sebenarnya/360,3=sebenarnya/365,4=30/360 Eropa}|=YEARFRAC(DATE(2012,1,1),DATE(2012,7,30),0)|0.58055556
`;
