export default String.raw`
AND||Semua syarat benar?|Hasilnya TRUE kalau semua syarat terpenuhi.|syarat:s+|=AND(1<2,3>1)|TRUE
BYCOL|365|Hitung tiap kolom|Menjalankan satu hitungan untuk tiap kolom di rentang.|x|=BYCOL({1,2;3,4},LAMBDA(kolom,MAX(kolom)))|3
BYROW|365|Hitung tiap baris|Menjalankan satu hitungan untuk tiap baris di rentang.|x|=BYROW({1,2;3,4},LAMBDA(baris,SUM(baris)))|3
FALSE||Nilai salah|Nilai logika FALSE.||=FALSE()|FALSE
GROUPBY|365|Rekap per kelompok dengan satu rumus|Mengelompokkan baris lalu menghitung tiap kelompok.|x|=GROUPBY({"a";"b";"a"},{1;2;3},SUM,0,0)|"a"
IF||Kalau begini maka begitu|Memilih salah satu dari dua hasil berdasarkan satu syarat.|syarat:s;kalau benar:s;kalau salah:s?|=IF(5>3,"Lulus","Gagal")|"Lulus"
IFERROR||Ganti error dengan nilai lain|Menampilkan nilai pengganti kalau hitungannya error.|hitungan:s!;kalau error:s|=IFERROR(210/0,"Error")|"Error"
IFNA|2013|Ganti #N/A dengan nilai lain|Menampilkan nilai pengganti hanya kalau hasilnya #N/A.|hitungan:s!;kalau #N/A:s|=IFNA(NA(),"Tidak ada")|"Tidak ada"
IFS|2019|Beberapa syarat berurutan|Memakai hasil dari syarat pertama yang benar.|syarat 1:s;hasil 1:s;syarat 2:s?;hasil 2:s?;syarat 3:s?;hasil 3:s?;syarat 4:s?;hasil 4:s?|=IFS(85>89,"A",85>79,"B",TRUE,"C")|"B"
LAMBDA|365|Buat hitungan sendiri|Menulis hitungan dengan isian sendiri, lalu langsung dipakai.|x|=LAMBDA(x,y,x+y)(3,4)|7
MAKEARRAY|365|Buat tabel dari rumus|Membuat tabel yang tiap selnya dihitung dari nomor baris dan kolomnya.|x|=MAKEARRAY(2,3,LAMBDA(b,k,b*k))|1
MAP|365|Ubah tiap nilai|Menjalankan satu hitungan untuk tiap nilai di rentang.|x|=MAP({1;2;3},LAMBDA(a,a*a))|1
NOT||Kebalikan|Membalik TRUE jadi FALSE dan sebaliknya.|syarat:s|=NOT(2>1)|FALSE
OR||Salah satu syarat benar?|Hasilnya TRUE kalau minimal satu syarat terpenuhi.|syarat:s+|=OR(1>2,3>1)|TRUE
PERCENTOF|365|Persen bagian dari total|Jumlah sebagian data dibagi jumlah semuanya.|bagian:r;semua:r|=PERCENTOF({2,3},{2,3,5})|0.5
REDUCE|365|Gabungkan semua nilai jadi satu|Menghitung berulang dari nilai awal sampai semua data terpakai.|x|=REDUCE(0,{1,2,3},LAMBDA(a,b,a+b^2))|14
SCAN|365|Hitungan berjalan|Seperti REDUCE, tapi hasil tiap langkah ditampilkan.|x|=SCAN(1,{1,2,3},LAMBDA(a,b,a*b))|1
SWITCH|2019|Ganti nilai menurut daftar|Mencocokkan satu nilai dengan daftar, lalu memakai hasilnya.|nilai:s;cocok 1:s;hasil 1:s;cocok 2:s?;hasil 2:s?;cocok 3:s?;hasil 3:s?;selain itu:s?|=SWITCH(2,1,"Minggu",2,"Senin",3,"Selasa")|"Senin"
TRUE||Nilai benar|Nilai logika TRUE.||=TRUE()|TRUE
XOR|2013|Tepat ganjil syarat yang benar?|Hasilnya TRUE kalau banyak syarat yang benar berjumlah ganjil.|syarat:s+|=XOR(3>0,2<9)|FALSE
`;
