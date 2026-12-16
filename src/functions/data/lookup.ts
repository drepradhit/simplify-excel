export default String.raw`
ADDRESS||Alamat sel dari nomor baris dan kolom|Membuat teks alamat sel seperti $C$2.|baris:s;kolom:s;kunci:o{1=baris dan kolom dikunci,2=baris dikunci,3=kolom dikunci,4=tidak dikunci}|=ADDRESS(2,3,2)|"C$2"
AREAS||Banyak area di rujukan|Banyak rentang terpisah di dalam satu rujukan.|rujukan:r|=AREAS(B2:D4)|1
CHOOSE||Pilih dari daftar menurut nomor|Nomor 1 memilih isian pertama, nomor 2 isian kedua, dan seterusnya.|nomor:s;pilihan 1:s;pilihan 2:s?;pilihan 3:s?;pilihan 4:s?;pilihan 5:s?|=CHOOSE(3,"Lebar","Panjang","Tinggi")|"Tinggi"
CHOOSECOLS|2024|Ambil kolom tertentu|Mengambil satu atau beberapa kolom dari rentang menurut nomornya.|rentang:r;nomor kolom:s+|=CHOOSECOLS({1,2,3;4,5,6},3,1)|3
CHOOSEROWS|2024|Ambil baris tertentu|Mengambil satu atau beberapa baris dari rentang menurut nomornya.|rentang:r;nomor baris:s+|=CHOOSEROWS({1,2;3,4;5,6},2)|3
COLUMN||Nomor kolom|Nomor urut kolom dari sebuah sel.|sel:r?|=COLUMN(B6)|2
COLUMNS||Banyak kolom|Banyak kolom di dalam rentang.|rentang:r|=COLUMNS({1,2,3;4,5,6})|3
DROP|2024|Buang baris atau kolom di ujung|Membuang sejumlah baris atau kolom. Angka minus membuang dari belakang.|rentang:r!;baris yang dibuang:s;kolom yang dibuang:s?|=DROP({1,2,3;4,5,6;7,8,9},2)|7
EXPAND|2024|Lebarkan rentang ke ukuran tertentu|Menambah baris dan kolom lalu mengisinya dengan nilai pengganti.|rentang:r;banyak baris:s;banyak kolom:s?;isi tambahan:s?|=EXPAND({1,2;3,4},3,3,"-")|1
FILTER|2021|Saring baris|Menampilkan hanya baris yang memenuhi syarat.|rentang:r!;syarat:r;kalau kosong:s?|=FILTER({1;2;3},{0;1;1},"")|2
FORMULATEXT|2013|Tampilkan rumus sebagai teks|Menampilkan rumus di sebuah sel sebagai teks.|sel:r|=FORMULATEXT(A2)|"=B2*2"
GETPIVOTDATA||Ambil angka dari PivotTable|Mengambil nilai ringkasan dari PivotTable yang sudah ada.|nama data:s;sel di PivotTable:r;nama kolom:s?;isi kolom:s?|=GETPIVOTDATA("Sales",A1)|#REF!
HLOOKUP||Cari di baris judul|Mencari nilai di baris pertama, lalu mengambil isi dari baris di bawahnya.|yang dicari:s;tabel:r;ambil baris ke:s;kecocokan:o{FALSE=harus persis,TRUE=paling dekat}|=HLOOKUP("Axles",A1:C4,2,FALSE)|4
HSTACK|2024|Jajarkan ke samping|Menyambung beberapa rentang ke samping.|rentang:r+|=HSTACK({1;2},{3;4})|1
HYPERLINK||Buat link yang bisa diklik|Membuat link ke alamat web atau ke sel lain.|alamat:s;tulisan:s?|=HYPERLINK("https://example.com","Klik di sini")|"Klik di sini"
IMAGE|2024|Tampilkan gambar dari alamat web|Memasang gambar dari internet ke dalam sel. Gambarnya baru muncul di Excel.|alamat gambar:s;keterangan:s?;ukuran:o{0=pas di dalam sel,1=penuhi sel,2=ukuran asli}|=IMAGE("https://example.com/a.png","logo",0)|~""
INDEX||Ambil isi menurut posisi|Mengambil isi dari baris dan kolom tertentu di rentang.|rentang:r!;baris ke:s;kolom ke:s?|=INDEX({1,2;3,4},2,2)|4
INDIRECT||Rujukan dari teks|Mengambil isi sel yang alamatnya ditulis sebagai teks.|teks alamat:s;gaya alamat:o{TRUE=A1,FALSE=R1C1}|=INDIRECT("B"&3,TRUE)|45
LOOKUP||Cari di kolom yang sudah urut|Mencari di satu kolom, lalu mengambil isi dari kolom lain. Kolom pencarian harus urut naik.|yang dicari:s;kolom pencarian:r;kolom hasil:r!?|=LOOKUP(4.19,{4.14,4.19,5.17,5.77,6.39},{"red","orange","yellow","green","blue"})|"orange"
MATCH||Posisi ke berapa|Nomor urut sebuah nilai di dalam kolom.|yang dicari:s;kolom pencarian:r;kecocokan:o{0=harus persis,1=terbesar yang tidak melebihi (data urut naik),-1=terkecil yang tidak kurang (data urut turun)}|=MATCH(41,{25,38,40,41},0)|4
OFFSET||Rentang yang digeser|Merujuk ke sel yang letaknya sekian baris dan kolom dari titik awal.|sel awal:r;geser baris:s;geser kolom:s;tinggi:s?;lebar:s?|=OFFSET(A1,2,1,1,1)|45
ROW||Nomor baris|Nomor urut baris dari sebuah sel.|sel:r?|=ROW(C10)|10
ROWS||Banyak baris|Banyak baris di dalam rentang.|rentang:r|=ROWS({1,2,3;4,5,6})|2
SORT|2021|Urutkan|Mengurutkan isi rentang.|rentang:r!;menurut kolom ke:s?;urutan:o{1=kecil ke besar,-1=besar ke kecil}|=SORT({3;1;2},1,-1)|3
SORTBY|2021|Urutkan menurut kolom lain|Mengurutkan rentang berdasarkan isi kolom lain.|rentang:r!;kolom acuan:r;urutan:o{1=kecil ke besar,-1=besar ke kecil}|=SORTBY({"a";"b";"c"},{3;1;2},1)|"b"
TAKE|2024|Ambil baris atau kolom di ujung|Mengambil sejumlah baris atau kolom pertama. Angka minus mengambil dari belakang.|rentang:r!;banyak baris:s;banyak kolom:s?|=TAKE({1,2,3;4,5,6;7,8,9},-1)|7
TOCOL|2024|Jadikan satu kolom|Menyusun semua isi rentang ke satu kolom.|rentang:r;yang dilewati:o{0=tidak ada,1=sel kosong,2=error,3=sel kosong dan error};arah baca:o{FALSE=per baris,TRUE=per kolom}|=TOCOL({1,2;3,4},0,TRUE)|1
TOROW|2024|Jadikan satu baris|Menyusun semua isi rentang ke satu baris.|rentang:r;yang dilewati:o{0=tidak ada,1=sel kosong,2=error,3=sel kosong dan error};arah baca:o{FALSE=per baris,TRUE=per kolom}|=TOROW({1,2;3,4},0,FALSE)|1
TRANSPOSE||Tukar baris jadi kolom|Membalik tabel: baris jadi kolom dan kolom jadi baris.|rentang:r|=TRANSPOSE({1,2,3;4,5,6})|1
UNIQUE|2021|Daftar tanpa duplikat|Menampilkan tiap nilai satu kali saja.|rentang:r!;bandingkan:o{FALSE=antar baris,TRUE=antar kolom};yang ditampilkan:o{FALSE=semua nilai berbeda,TRUE=hanya yang muncul sekali}|=UNIQUE({5;5;7},FALSE,TRUE)|7
VLOOKUP||Cari di kolom pertama|Mencari nilai di kolom pertama tabel, lalu mengambil isi dari kolom di kanannya.|yang dicari:s;tabel:r;ambil kolom ke:s;kecocokan:o{FALSE=harus persis,TRUE=paling dekat}|=VLOOKUP(102,A2:C4,2,FALSE)|"Fortana"
VSTACK|2024|Tumpuk ke bawah|Menyambung beberapa rentang ke bawah.|rentang:r!+|=VSTACK({1,2},{3,4})|1
WRAPCOLS|2024|Pecah jadi beberapa kolom|Menyusun satu deret jadi kolom-kolom dengan jumlah baris tetap.|rentang:r;baris per kolom:s;isi tambahan:s?|=WRAPCOLS({1,2,3,4,5},3,0)|1
WRAPROWS|2024|Pecah jadi beberapa baris|Menyusun satu deret jadi baris-baris dengan jumlah kolom tetap.|rentang:r;kolom per baris:s;isi tambahan:s?|=WRAPROWS({1,2,3,4,5},3,0)|1
XLOOKUP|2021|Cari dan ambil, versi baru|Mencari nilai di satu kolom lalu mengambil isi dari kolom lain, ke arah mana pun.|yang dicari:s;kolom pencarian:r;kolom hasil:r!;kalau tidak ketemu:s?;kecocokan:o{0=harus persis,-1=persis atau yang lebih kecil,1=persis atau yang lebih besar,2=pakai tanda * dan ?};arah:o{1=dari atas,-1=dari bawah}|=XLOOKUP("BR",{"CN","IN","US","BR"},{86,91,1,55},"",0,1)|55
XMATCH|2021|Posisi ke berapa, versi baru|Nomor urut sebuah nilai di dalam kolom.|yang dicari:s;kolom pencarian:r;kecocokan:o{0=harus persis,-1=persis atau yang lebih kecil,1=persis atau yang lebih besar,2=pakai tanda * dan ?};arah:o{1=dari atas,-1=dari bawah}|=XMATCH("b",{"a","b","c","b"},0,-1)|4
`;
