export default String.raw`
BETADIST||Distribusi beta|Versi lama dari BETA.DIST.|x:s;alfa:s;beta:s;batas bawah:s?;batas atas:s?|=BETADIST(2,8,10,1,3)|0.6854706
BETAINV||Kebalikan distribusi beta|Versi lama dari BETA.INV.|peluang:s;alfa:s;beta:s;batas bawah:s?;batas atas:s?|=BETAINV(0.685470581,8,10,1,3)|2
BINOMDIST||Distribusi binomial|Versi lama dari BINOM.DIST.|banyak sukses:s;banyak percobaan:s;peluang sukses:s;hasil:o{FALSE=tepat sebanyak itu,TRUE=paling banyak sebanyak itu}|=BINOMDIST(6,10,0.5,FALSE)|0.2050781
CHIDIST||Distribusi chi-kuadrat, ekor kanan|Versi lama dari CHISQ.DIST.RT.|x:s;derajat bebas:s|=CHIDIST(18.307,10)|0.0500006
CHIINV||Kebalikan chi-kuadrat, ekor kanan|Versi lama dari CHISQ.INV.RT.|peluang:s;derajat bebas:s|=CHIINV(0.050001,10)|18.306973
CHITEST||Uji chi-kuadrat|Versi lama dari CHISQ.TEST.|data asli:r;nilai harapan:r|=CHITEST({58,35;11,25;10,23},{45.35,47.65;17.56,18.44;16.09,16.91})|0.000308
CONFIDENCE||Margin kepercayaan|Versi lama dari CONFIDENCE.NORM.|tingkat kesalahan:s;simpangan baku:s;banyak data:s|=CONFIDENCE(0.05,2.5,50)|0.692951912
COVAR||Kovarian|Versi lama dari COVARIANCE.P.|kolom pertama:r;kolom kedua:r|=COVAR({3,2,4,5,6},{9,7,12,15,17})|5.2
CRITBINOM||Kebalikan distribusi binomial|Versi lama dari BINOM.INV.|banyak percobaan:s;peluang sukses:s;batas peluang:s|=CRITBINOM(6,0.5,0.75)|4
EXPONDIST||Distribusi eksponensial|Versi lama dari EXPON.DIST.|x:s;lambda:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=EXPONDIST(0.2,10,FALSE)|1.35335283
FDIST||Distribusi F, ekor kanan|Versi lama dari F.DIST.RT.|x:s;derajat bebas 1:s;derajat bebas 2:s|=FDIST(15.20686486,6,4)|0.01
FINV||Kebalikan distribusi F, ekor kanan|Versi lama dari F.INV.RT.|peluang:s;derajat bebas 1:s;derajat bebas 2:s|=FINV(0.01,6,4)|15.206865
FTEST||Uji F|Versi lama dari F.TEST.|kelompok pertama:r;kelompok kedua:r|=FTEST({6,7,9,15,21},{20,28,31,38,40})|0.64831785
GAMMADIST||Distribusi gamma|Versi lama dari GAMMA.DIST.|x:s;alfa:s;beta:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=GAMMADIST(10.00001131,9,2,FALSE)|0.032639
GAMMAINV||Kebalikan distribusi gamma|Versi lama dari GAMMA.INV.|peluang:s;alfa:s;beta:s|=GAMMAINV(0.068094,9,2)|10.0000112
HYPGEOMDIST||Distribusi hipergeometrik|Versi lama dari HYPGEOM.DIST.|sukses di sampel:s;ukuran sampel:s;sukses di populasi:s;ukuran populasi:s|=HYPGEOMDIST(1,4,8,20)|0.363261
LOGINV||Kebalikan distribusi lognormal|Versi lama dari LOGNORM.INV.|peluang:s;rata-rata ln(x):s;simpangan baku ln(x):s|=LOGINV(0.039084,3.5,1.2)|4.0000252
LOGNORMDIST||Distribusi lognormal|Versi lama dari LOGNORM.DIST.|x:s;rata-rata ln(x):s;simpangan baku ln(x):s|=LOGNORMDIST(4,3.5,1.2)|0.0390836
MODE||Angka yang paling sering muncul|Versi lama dari MODE.SNGL.|angka:r!+|=MODE({5.6,4,4,3,2,4})|4
NEGBINOMDIST||Distribusi binomial negatif|Versi lama dari NEGBINOM.DIST.|banyak gagal:s;banyak sukses:s;peluang sukses:s|=NEGBINOMDIST(10,5,0.25)|0.0550487
NORMDIST||Distribusi normal|Versi lama dari NORM.DIST.|x:s;rata-rata:s;simpangan baku:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=NORMDIST(42,40,1.5,FALSE)|0.10934
NORMINV||Kebalikan distribusi normal|Versi lama dari NORM.INV.|peluang:s;rata-rata:s;simpangan baku:s|=NORMINV(0.908789,40,1.5)|42.000002
NORMSDIST||Distribusi normal baku|Versi lama dari NORM.S.DIST.|z:s|=NORMSDIST(1.333333)|0.908788726
NORMSINV||Kebalikan distribusi normal baku|Versi lama dari NORM.S.INV.|peluang:s|=NORMSINV(0.9088)|1.3334
PERCENTILE||Persentil|Versi lama dari PERCENTILE.INC.|angka:r!;persentil (0 sampai 1):s|=PERCENTILE({1,3,2,4},0.3)|1.9
PERCENTRANK||Posisi persen dalam data|Versi lama dari PERCENTRANK.INC.|angka:r;nilai yang dicari:s;angka penting:s?|=PERCENTRANK({13,12,11,8,4,3,2,1,1,1},4)|0.555
POISSON||Distribusi Poisson|Versi lama dari POISSON.DIST.|banyak kejadian:s;rata-rata kejadian:s;hasil:o{TRUE=paling banyak sebanyak itu,FALSE=tepat sebanyak itu}|=POISSON(2,5,FALSE)|0.084224
QUARTILE||Kuartil|Versi lama dari QUARTILE.INC.|angka:r!;kuartil:o{1=pertama (25%),0=terkecil,2=kedua (median),3=ketiga (75%),4=terbesar}|=QUARTILE({1,2,4,7,8,9,10,12},1)|3.5
RANK||Ranking|Versi lama dari RANK.EQ.|angka:s;dibandingkan dengan:r;urutan:o{0=terbesar jadi nomor 1,1=terkecil jadi nomor 1}|=RANK(A3,A2:A6,1)|3
STDEV||Simpangan baku sampel|Versi lama dari STDEV.S.|angka:r+|=STDEV(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|27.46391572
STDEVP||Simpangan baku populasi|Versi lama dari STDEV.P.|angka:r+|=STDEVP(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|26.05455814
TDIST||Distribusi t|Versi lama dari T.DIST.2T dan T.DIST.RT.|x:s;derajat bebas:s;arah:o{2=dua ekor,1=satu ekor}|=TDIST(1.959999998,60,2)|0.054645
TINV||Kebalikan distribusi t, dua ekor|Versi lama dari T.INV.2T.|peluang:s;derajat bebas:s|=TINV(0.054645,60)|1.96
TTEST||Uji t dua kelompok|Versi lama dari T.TEST.|kelompok pertama:r;kelompok kedua:r;arah:o{2=dua ekor,1=satu ekor};jenis:o{1=berpasangan,2=varian sama,3=varian beda}|=TTEST({3,4,5,8,9,1,2,4,5},{6,19,3,2,14,4,5,17,1},2,1)|0.196016
VAR||Varian sampel|Versi lama dari VAR.S.|angka:r+|=VAR(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|754.2666667
VARP||Varian populasi|Versi lama dari VAR.P.|angka:r+|=VARP(1345,1301,1368,1322,1310,1370,1318,1350,1303,1299)|678.84
WEIBULL||Distribusi Weibull|Versi lama dari WEIBULL.DIST.|x:s;alfa:s;beta:s;hasil:o{TRUE=peluang kumulatif,FALSE=kepadatan}|=WEIBULL(105,20,100,FALSE)|0.035589
ZTEST||Uji z|Versi lama dari Z.TEST.|angka:r;nilai yang diuji:s;simpangan baku:s?|=ZTEST({3,6,7,8,6,5,4,2,1,9},6)|0.863043
`;
