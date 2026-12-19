// Bikin ulang uji-fitur.xlsx: node fixtures/uji-fitur.mjs
// Angka di sheet Panduan dihitung di sini, terpisah dari kode aplikasi, supaya bisa jadi kunci jawaban.
import ExcelJS from 'exceljs';
import { writeFileSync } from 'node:fs';

const d = (y, m, day) => new Date(Date.UTC(y, m - 1, day)), id = (n, max = 2) => n.toLocaleString('id-ID', { maximumFractionDigits: max });
const RP = '"Rp"#,##0', DATE = 'dd/mm/yyyy', wb = new ExcelJS.Workbook();
const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } }), thin = { style: 'thin', color: { argb: 'FFBFBFBF' } }, box = { top: thin, left: thin, bottom: thin, right: thin };
let seed = 7; const rnd = (n) => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };

function table(ws, top, heads, rows, widths, formats = {}) {
  heads.forEach((h, i) => { const c = ws.getCell(top, i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = fill('FF1F4E79'); c.border = box; c.alignment = { vertical: 'middle' }; ws.getColumn(i + 1).width = widths[i]; });
  rows.forEach((row, r) => row.forEach((v, i) => { const c = ws.getCell(top + 1 + r, i + 1); c.value = v; c.border = box; if (formats[heads[i]]) c.numFmt = formats[heads[i]]; }));
}
const guide = wb.addWorksheet('Panduan', { views: [{ state: 'frozen', ySplit: 3 }] });

/* ---------- Barang ---------- */
const items = [['BRG-01', 'Pulpen', 2200, 3500, 240], ['BRG-02', 'Buku tulis', 4100, 6000, 180], ['BRG-03', 'Map plastik', 1500, 2500, 95], ['BRG-04', 'Spidol', 6200, 9000, 60], ['BRG-05', 'Penghapus', 900, 1500, 410], ['BRG-06', 'Stapler', 18500, 27500, 32], ['BRG-07', 'Kertas A4', 41000, 52000, 75], ['BRG-08', 'Lakban', 7800, 12000, 0]];
const price = Object.fromEntries(items.map((x) => [x[0], x[3]])); price['BRG-99'] = 10000;

/* ---------- Penjualan ---------- */
const cabang = ['Bandung', 'Garut', 'Cimahi', 'Sumedang'], sales = ['Ani', 'Budi', 'Citra', 'Dedi', 'Eka'];
const data = Array.from({ length: 120 }, (_, i) => { const kode = i % 29 === 11 ? 'BRG-99' : items[rnd(8)][0], tgl = d(2026, 1 + Math.floor(i / 20), 1 + rnd(28)); return { no: `INV-${String(i + 1).padStart(4, '0')}`, tgl, cab: cabang[rnd(4)], sales: sales[rnd(5)], kode, n: 1 + rnd(40), h: price[kode], tempo: new Date(+tgl + 30 * 864e5), st: rnd(3) ? 'Lunas' : 'Belum' }; });
for (const [to, from] of [[33, 32], [71, 70], [108, 12]]) data[to] = { ...data[from] };
const S = wb.addWorksheet('Penjualan', { views: [{ state: 'frozen', ySplit: 4 }], properties: { tabColor: { argb: 'FF107C41' } } }), H = ['No Faktur', 'Tanggal', 'Cabang', 'Sales', 'Kode Barang', 'Jumlah', 'Harga', 'Total', 'Jatuh Tempo', 'Status'];
S.mergeCells('A1:J1'); S.getCell('A1').value = 'Laporan Penjualan Toko ATK'; S.getCell('A1').font = { bold: true, size: 16 }; S.getCell('A1').alignment = { horizontal: 'center' };
S.mergeCells('A2:J2'); S.getCell('A2').value = 'Januari sampai Juni 2026, data contoh'; S.getCell('A2').font = { italic: true, color: { argb: 'FF595959' } }; S.getCell('A2').alignment = { horizontal: 'center' };
table(S, 4, H, data.map((x, i) => [x.no, x.tgl, x.cab, x.sales, x.kode, x.n, x.h, { formula: `F${i + 5}*G${i + 5}`, result: x.n * x.h }, x.tempo, x.st]), [13, 12, 12, 10, 15, 11, 12, 14, 15, 10], { Tanggal: DATE, 'Jatuh Tempo': DATE, Harga: RP, Total: RP });
const total = data.reduce((a, x) => a + x.n * x.h, 0), qty = data.reduce((a, x) => a + x.n, 0);
for (const [a, v] of [['A125', 'Total'], ['F125', { formula: 'SUM(F5:F124)', result: qty }], ['H125', { formula: 'SUM(H5:H124)', result: total }]]) { S.getCell(a).value = v; }
for (let c = 1; c <= 10; c++) { const x = S.getCell(125, c); x.font = { bold: true }; x.fill = fill('FFE2EFDA'); x.border = { top: { style: 'medium' } }; } S.getCell('H125').numFmt = RP;
S.autoFilter = 'A4:J124';
S.addConditionalFormatting({ ref: 'F5:F124', rules: [{ type: 'dataBar', priority: 1, cfvo: [{ type: 'min' }, { type: 'max' }], color: { argb: 'FF63BE7B' } }] });
S.addConditionalFormatting({ ref: 'J5:J124', rules: [{ type: 'containsText', operator: 'containsText', text: 'Belum', priority: 2, style: { font: { color: { argb: 'FF9C0006' } }, fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFC7CE' } } } }] });
for (let r = 5; r <= 124; r++) S.getCell(`J${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Lunas,Belum"'] };
S.getCell('I4').note = 'Jatuh tempo 30 hari setelah tanggal faktur.';

const B = wb.addWorksheet('Barang'); table(B, 1, ['Kode', 'Nama Barang', 'Harga Modal', 'Harga Jual', 'Stok'], items, [10, 18, 14, 14, 9], { 'Harga Modal': RP, 'Harga Jual': RP });

/* ---------- Karyawan ---------- */
const people = [[7, '  budi   santoso ', '0812-3456-7890', d(1990, 5, 12), d(2015, 2, 2), 'Gudang', 8, 17, 4350000], [12, 'ANI LESTARI', '+62 813 2222 3333', d(1994, 11, 30), d(2018, 7, 16), null, 22, 6, 4900000], [45, 'citra dewi', '62821.4444.5555', d(1988, 2, 29), d(2012, 1, 9), null, 14, 22.5, 5600000], [103, 'Dedi  Kurnia', '(0857) 777 8888', d(1999, 8, 17), d(2022, 3, 1), 'Keuangan', 8, 16.5, 4700000], [210, 'eka putri', '8951234567', d(1996, 12, 1), d(2020, 10, 5), null, 8.25, 17.25, 5100000], [318, 'Fajar Nugroho ', '0819 9999 0000', d(1985, 4, 25), d(2010, 6, 21), 'Penjualan', 23, 7, 6300000]];
const K = wb.addWorksheet('Karyawan'); table(K, 1, ['NIK', 'Nama', 'No HP', 'Tanggal Lahir', 'Tanggal Masuk', 'Divisi', 'Jam Masuk', 'Jam Pulang', 'Gaji'], people.map((p) => p.map((v, i) => (i === 6 || i === 7 ? v / 24 : v))), [8, 20, 20, 14, 14, 13, 11, 11, 14], { 'Tanggal Lahir': DATE, 'Tanggal Masuk': DATE, 'Jam Masuk': 'hh:mm', 'Jam Pulang': 'hh:mm', Gaji: RP });

/* ---------- Nilai dan batas grade ---------- */
const marks = ['Aulia', 'Bagas', 'Cantika', 'Dimas', 'Elsa', 'Farhan', 'Gita', 'Hana', 'Ilham', 'Joko', 'Kirana', 'Lutfi'].map((n, i) => { const [a, b, c] = [60 + rnd(40), 55 + rnd(45), 55 + rnd(45)]; return [n, `7${'ABC'[i % 3]}`, a, b, c, Math.round(a * 30 + b * 30 + c * 40) / 100]; });
const N = wb.addWorksheet('Nilai'); table(N, 1, ['Nama Siswa', 'Kelas', 'Tugas', 'UTS', 'UAS', 'Nilai Akhir'], marks.map((m, i) => [...m.slice(0, 5), { formula: `ROUND(C${i + 2}*30%+D${i + 2}*30%+E${i + 2}*40%,2)`, result: m[5] }]), [14, 8, 9, 9, 9, 13]);
N.addConditionalFormatting({ ref: 'F2:F13', rules: [{ type: 'colorScale', priority: 1, cfvo: [{ type: 'min' }, { type: 'percentile', value: 50 }, { type: 'max' }], color: [{ argb: 'FFF8696B' }, { argb: 'FFFFEB84' }, { argb: 'FF63BE7B' }] }] });
const G = wb.addWorksheet('Batas Grade'); table(G, 1, ['Batas Bawah', 'Grade'], [[0, 'D'], [65, 'C'], [75, 'B'], [85, 'A']], [13, 9]);

/* ---------- Target per bulan (melebar) ---------- */
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'], target = cabang.map((c, i) => [c, ...months.map((_, j) => (8 + i + j) * 250000)]);
const T = wb.addWorksheet('Target'); table(T, 1, ['Cabang', ...months], target, [12, 13, 13, 13, 13, 13, 13], Object.fromEntries(months.map((m) => [m, RP])));

/* ---------- Data berantakan ---------- */
const messy = [['Toko Maju', '1.250.000,50', '13/01/2026', 'lunas'], ['toko maju', '875.000', '25/01/2026', 'Lunas'], null, ['Sinar Jaya', '2.400.000', '28/02/2026', 'BELUM'], ['Abadi', '310.500,25', '17/03/2026', null], null, ['Berkah', '1.999.999', '30/04/2026', 'lunas']];
const M = wb.addWorksheet('Berantakan'); table(M, 1, ['Nama Toko', 'Omzet', 'Tanggal', 'Keterangan'], messy.map((x) => x ?? []), [16, 16, 14, 14]);
for (let r = 2; r <= 8; r++) for (const c of 'BC') M.getCell(`${c}${r}`).numFmt = '@';

/* ---------- Tampilan ---------- */
const V = wb.addWorksheet('Tampilan', { views: [{ showGridLines: false }] }); V.columns = [{ width: 24 }, { width: 18 }, { width: 10, hidden: true }, { width: 22 }];
[['Rupiah', 1500000, RP], ['Persen', 0.1234, '0.0%'], ['Minus merah', -2500, '#,##0;[Red]-#,##0'], ['Tanggal panjang', d(2026, 8, 17), '[$-421]dd mmmm yyyy'], ['Nol di depan', 42, '00000'], ['Kolom kekecilan', 12345678901234, '#,##0.00']].forEach(([a, v, f], i) => { V.getCell(i + 1, 1).value = a; V.getCell(i + 1, 2).value = v; V.getCell(i + 1, 2).numFmt = f; });
V.getCell('A8').value = { richText: [{ text: 'Sebagian ' }, { text: 'tebal', font: { bold: true } }, { text: ' dan ' }, { text: 'merah', font: { color: { argb: 'FFC00000' } } }] }; V.getCell('A9').value = { text: 'Tautan ke example.com', hyperlink: 'https://example.com' }; V.getCell('A9').font = { color: { argb: 'FF0563C1' }, underline: true };
V.getCell('A10').value = 'Teks panjang ini meluber ke sel kosong di sebelahnya'; V.getCell('A11').value = 'Teks panjang ini turun ke baris baru di dalam sel'; V.getCell('A11').alignment = { wrapText: true }; V.getRow(11).height = 48;
V.mergeCells('A13:B14'); V.getCell('A13').value = 'Sel digabung'; V.getCell('A13').alignment = { horizontal: 'center', vertical: 'middle' }; V.getCell('A13').fill = fill('FFFFE699'); V.getCell('A13').border = { top: { style: 'medium' }, left: { style: 'medium' }, bottom: { style: 'medium' }, right: { style: 'medium' } };
V.getCell('D1').value = 'Kolom C disembunyikan'; V.getCell('C1').value = 'tersembunyi';
wb.addWorksheet('Rahasia', { state: 'hidden' }).getCell('A1').value = 'Sheet tersembunyi, harus tetap ada di file hasil';

/* ---------- Panduan ---------- */
const by = (k, f = (x) => x.n * x.h, start = 0, pick = (a, b) => a + b) => { const m = new Map(); for (const x of data) m.set(x[k], m.has(x[k]) ? pick(m.get(x[k]), f(x)) : f(x)); return [...m]; };
const list = (m) => m.map(([k, v]) => `${k} ${id(v)}`).join(', '), month = months.map((m, j) => [m, data.filter((x) => x.tgl.getUTCMonth() === j).reduce((a, x) => a + x.n * x.h, 0)]);
const best = [...data].map((x) => x.n * x.h).sort((a, b) => b - a), feb = data.filter((x) => x.tgl >= d(2026, 2, 1) && x.tgl <= d(2026, 3, 31)).reduce((a, x) => a + x.n * x.h, 0), mix = data.filter((x) => x.cab === 'Bandung' && x.st === 'Belum');
const grade = (v) => (v >= 85 ? 'A' : v >= 75 ? 'B' : v >= 65 ? 'C' : 'D'), grades = ['A', 'B', 'C', 'D'].map((g) => `${g} ${marks.filter((m) => grade(m[5]) === g).length} siswa`).join(', ');
const steps = [
  ['Penjualan', 'Hitung dengan syarat', 'Total per kelompok', 'Jumlahkan Total untuk tiap Cabang', `${list(by('cab'))}. Total ${id(total)}`],
  ['Penjualan', 'Hitung dengan syarat', 'Total kalau memenuhi satu atau beberapa syarat', 'Total, kalau Cabang sama dengan Bandung dan Status sama dengan Belum', id(mix.reduce((a, x) => a + x.n * x.h, 0))],
  ['Penjualan', 'Hitung dengan syarat', 'Total antara dua tanggal', 'Total, Tanggal dari 1 Februari sampai 31 Maret 2026', id(feb)],
  ['Penjualan', 'Hitung dengan syarat', 'Hitung berapa macam nilai yang berbeda', 'Kolom Kode Barang', String(by('kode').length)],
  ['Penjualan', 'Cari dan cocokkan', 'Ambil data dari tabel lain', 'Cocokkan Kode Barang dengan Kode di sheet Barang, ambil Nama Barang', `Nama barang di tiap baris. ${data.filter((x) => x.kode === 'BRG-99').length} baris BRG-99 jadi "Tidak ditemukan" karena memang tidak ada di daftar`],
  ['Penjualan', 'Rapikan data', 'Tandai duplikat tanpa menghapus', 'Kolom No Faktur', '6 baris ditandai, yaitu 3 pasang faktur kembar'],
  ['Penjualan', 'Rapikan data', 'Hapus baris duplikat', 'Kolom No Faktur', 'Sheet baru berisi 117 baris'],
  ['Penjualan', 'Rekap dan susun ulang', 'Rekap per bulan', 'Jumlahkan Total menurut Tanggal', list(month)],
  ['Penjualan', 'Rekap dan susun ulang', 'Pisahkan data jadi sheet per kelompok', 'Kolom Cabang', '4 sheet baru, satu per cabang'],
  ['Penjualan', 'Urutkan dan saring', 'Ambil 10 teratas atau terbawah', '10 baris dengan Total terbesar', `Baris pertama ${id(best[0])}, baris kesepuluh ${id(best[9])}`],
  ['Penjualan', 'Urutkan dan saring', 'Saring data ke sheet baru', 'Status sama dengan Belum', `${data.filter((x) => x.st === 'Belum').length} baris`],
  ['Penjualan', 'Persen dan perubahan', 'Tambah pajak (tarif diisi user)', 'Pajak 11% ke Total', `Baris pertama: pajak ${id(data[0].n * data[0].h * 0.11)}`],
  ['Barang', 'Persen dan perubahan', 'Margin dan markup', 'Harga Modal dan Harga Jual', `Pulpen: margin ${id((1300 / 3500) * 100, 1)}%, markup ${id((1300 / 2200) * 100, 1)}%`],
  ['Karyawan', 'Rapikan data', 'Rapikan spasi berlebih', 'Kolom Nama', 'Baris pertama jadi "budi santoso"'],
  ['Karyawan', 'Rapikan data', 'Samakan format nomor HP (08 atau +62)', 'Kolom No HP, awalan 08', people.map((p) => `0${p[2].replace(/\D/g, '').replace(/^(62|0)/, '')}`).join(', ')],
  ['Karyawan', 'Rapikan data', 'Isi sel kosong dengan nilai di atasnya', 'Kolom Divisi', 'Gudang, Gudang, Gudang, Keuangan, Keuangan, Penjualan'],
  ['Karyawan', 'Tanggal dan waktu', 'Hitung jam kerja, termasuk lewat tengah malam', 'Jam Masuk sampai Jam Pulang', people.map((p) => { const h = (p[7] - p[6] + 24) % 24; return `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`; }).join(', ')],
  ['Karyawan', 'Olah teks', 'Terbilang (angka jadi kalimat)', 'Kolom Gaji', 'Baris pertama: empat juta tiga ratus lima puluh ribu rupiah'],
  ['Karyawan', 'Olah teks', 'Tambah angka nol di depan', 'NIK sampai 5 digit', '00007, 00012, 00045, 00103, 00210, 00318'],
  ['Nilai', 'Kondisi dan label', 'Label bertingkat (A, B, C, D)', 'Kolom Nilai Akhir, batas 85, 75, 65', grades],
  ['Nilai', 'Cari dan cocokkan', 'Cari nilai berdasarkan rentang (tarif, grade)', 'Nilai Akhir dengan Batas Bawah di sheet Batas Grade, ambil Grade', `Sama: ${grades}`],
  ['Nilai', 'Urutkan dan saring', 'Kasih peringkat', 'Kolom Nilai Akhir, nomor 1 yang terbesar', `Peringkat 1: ${[...marks].sort((a, b) => b[5] - a[5])[0][0]}`],
  ['Target', 'Rekap dan susun ulang', 'Ubah tabel melebar jadi memanjang', 'Pertahankan Cabang, ubah Jan sampai Jun jadi baris', 'Sheet baru berisi 24 baris'],
  ['Berantakan', 'Rapikan data', 'Ubah teks jadi angka', 'Kolom Omzet, format Indonesia', '1.250.000,5 dan seterusnya, sekarang bisa dijumlahkan'],
  ['Berantakan', 'Rapikan data', 'Hapus baris kosong', 'Semua kolom kosong', 'Sheet baru berisi 5 baris'],
  ['Penjualan', 'Matematika', 'Bulatkan ke atas (ROUNDUP)', 'Angka [Total]/3, angka di belakang koma -3', `Baris pertama ${id(Math.ceil((data[0].n * data[0].h) / 3000) * 1000)}`],
];
guide.mergeCells('A1:F1'); guide.getCell('A1').value = 'Panduan uji fitur'; guide.getCell('A1').font = { bold: true, size: 16 };
guide.mergeCells('A2:F2'); guide.getCell('A2').value = 'Klik tab sheetnya di bawah grid, pilih kategori dan pekerjaannya, lalu bandingkan dengan kolom paling kanan. Semua data di file ini karangan.'; guide.getCell('A2').font = { color: { argb: 'FF595959' } };
table(guide, 3, ['No', 'Sheet', 'Kategori', 'Mau ngapain', 'Isian', 'Hasil yang benar'], steps.map((s, i) => [i + 1, ...s]), [5, 13, 24, 38, 42, 58]);
steps.forEach((s, i) => { const row = guide.getRow(i + 4); row.eachCell((c) => { c.alignment = { wrapText: true, vertical: 'top' }; }); row.height = 15 * Math.max(Math.ceil(s[4].length / 54), Math.ceil(s[3].length / 38), Math.ceil(s[2].length / 34)) + 3; });

writeFileSync(new URL('./uji-fitur.xlsx', import.meta.url), Buffer.from(await wb.xlsx.writeBuffer()));
steps.forEach((s, i) => console.log(i + 1, s.join(' | ')));
