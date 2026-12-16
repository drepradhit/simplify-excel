const P = 'tabel beserta judulnya:r;kolom yang dihitung:s;rentang syarat:r';
export default String.raw`
DAVERAGE||Rata-rata dengan tabel syarat|Rata-rata dari baris yang cocok dengan rentang syarat.|${P}|=DAVERAGE(A1:E7,"Hasil",H1:I2)|12
DCOUNT||Hitung angka dengan tabel syarat|Banyak sel angka di baris yang cocok dengan rentang syarat.|${P}|=DCOUNT(A1:E7,"Umur",H1:I2)|2
DCOUNTA||Hitung sel terisi dengan tabel syarat|Banyak sel terisi di baris yang cocok dengan rentang syarat.|${P}|=DCOUNTA(A1:E7,"Laba",G1:G2)|3
DGET||Ambil satu nilai dengan tabel syarat|Mengambil isi dari satu-satunya baris yang cocok.|${P}|=DGET(A1:E7,"Hasil",J1:J2)|9
DMAX||Terbesar dengan tabel syarat|Angka terbesar dari baris yang cocok dengan rentang syarat.|${P}|=DMAX(A1:E7,"Laba",G1:G3)|105
DMIN||Terkecil dengan tabel syarat|Angka terkecil dari baris yang cocok dengan rentang syarat.|${P}|=DMIN(A1:E7,"Laba",H1:I2)|75
DPRODUCT||Kalikan dengan tabel syarat|Hasil kali angka dari baris yang cocok dengan rentang syarat.|${P}|=DPRODUCT(A1:E7,"Hasil",H1:I2)|140
DSTDEV||Simpangan baku sampel dengan tabel syarat|Simpangan baku sampel dari baris yang cocok.|${P}|=DSTDEV(A1:E7,"Hasil",G1:G3)|2.96648
DSTDEVP||Simpangan baku populasi dengan tabel syarat|Simpangan baku populasi dari baris yang cocok.|${P}|=DSTDEVP(A1:E7,"Hasil",G1:G3)|2.65330
DSUM||Jumlahkan dengan tabel syarat|Jumlah angka dari baris yang cocok dengan rentang syarat.|${P}|=DSUM(A1:E7,"Laba",G1:G2)|225
DVAR||Varian sampel dengan tabel syarat|Varian sampel dari baris yang cocok.|${P}|=DVAR(A1:E7,"Hasil",G1:G3)|8.8
DVARP||Varian populasi dengan tabel syarat|Varian populasi dari baris yang cocok.|${P}|=DVARP(A1:E7,"Hasil",G1:G3)|7.04
`;
