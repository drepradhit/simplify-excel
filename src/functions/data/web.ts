export default String.raw`
ENCODEURL|2013|Amankan teks untuk alamat web|Mengubah spasi dan tanda khusus jadi kode yang aman di alamat web.|teks:s|=ENCODEURL("Nilai Akhir 10%")|"Nilai%20Akhir%2010%25"
FILTERXML|2013|Ambil data dari teks XML|Mengambil isi dari teks XML dengan XPath. Hanya jalan di Excel Windows, dan preview di sini cuma mengenal pola //nama.|teks XML:s;XPath:s|=FILTERXML("<a><b>7</b></a>","//b")|7
`;
