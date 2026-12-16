// Muncul di menu dan pencarian dengan alasannya, supaya orang tidak mengira fungsinya terlewat
export default String.raw`
CALL|Panggil prosedur DLL|memanggil DLL
CUBEKPIMEMBER|Ambil indikator dari kubus OLAP|butuh koneksi ke server OLAP
CUBEMEMBER|Ambil anggota kubus OLAP|butuh koneksi ke server OLAP
CUBEMEMBERPROPERTY|Ambil sifat anggota kubus OLAP|butuh koneksi ke server OLAP
CUBERANKEDMEMBER|Ambil anggota kubus menurut peringkat|butuh koneksi ke server OLAP
CUBESET|Susun kumpulan anggota kubus OLAP|butuh koneksi ke server OLAP
CUBESETCOUNT|Hitung anggota kumpulan OLAP|butuh koneksi ke server OLAP
CUBEVALUE|Ambil nilai dari kubus OLAP|butuh koneksi ke server OLAP
DETECTLANGUAGE|Kenali bahasa teks|butuh layanan Microsoft
ENTITY|Buat tipe data tertaut|butuh tipe data tertaut Microsoft
EUROCONVERT|Ubah mata uang euro lama|butuh add-in Euro Currency Tools
FIELDVALUE|Ambil bagian dari tipe data tertaut|butuh tipe data tertaut Microsoft
FORECAST.ETS|Perkiraan dengan pola musiman|belum ada di mesin hitung
FORECAST.ETS.CONFINT|Selang kepercayaan perkiraan musiman|belum ada di mesin hitung
FORECAST.ETS.SEASONALITY|Panjang pola musiman|belum ada di mesin hitung
FORECAST.ETS.STAT|Statistik perkiraan musiman|belum ada di mesin hitung
FORMATNUMBER|Beri format angka di dalam rumus|belum ada di mesin hitung
IMCOTH|Cotangen hiperbolik bilangan kompleks|hanya ada di Google Sheets, di Excel jadi #NAME?
IMLOG|Logaritma bilangan kompleks|hanya ada di Google Sheets, di Excel jadi #NAME?
IMTANH|Tangen hiperbolik bilangan kompleks|hanya ada di Google Sheets, di Excel jadi #NAME?
INFO|Keterangan tentang Excel yang dipakai|membaca lingkungan Excel
ISOMITTED|Isian LAMBDA dikosongkan?|hanya bermakna di dalam LAMBDA
JIS|Huruf biasa jadi huruf lebar Jepang|hanya ada di Excel bahasa Jepang, pakai DBCS
PHONETIC|Cara baca huruf Jepang|khusus teks Jepang, belum ada di mesin hitung
PIVOTBY|Tabel pivot dengan satu rumus|belum ada di mesin hitung
REGISTER.ID|Nomor daftar prosedur DLL|memanggil DLL
RTD|Data langsung dari program lain|butuh program COM di Windows
STOCKHISTORY|Riwayat harga saham|butuh layanan data Microsoft
TRANSLATE|Terjemahkan teks|butuh layanan Microsoft
TRIMRANGE|Buang baris dan kolom kosong di pinggir|belum ada di mesin hitung
WEBSERVICE|Ambil data dari alamat web|butuh internet, sedangkan aplikasi ini jalan tanpa server
`;
