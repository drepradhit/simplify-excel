// Bikin ulang semua fixture: node fixtures/make.mjs
// ExcelJS hanya dipakai di sini sebagai penulis file yang independen dari kode aplikasi.
import ExcelJS from 'exceljs';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';

const OUT = new URL('./', import.meta.url);
const path = (n) => new URL(n, OUT);
const save = async (wb, n) => writeFileSync(path(n), Buffer.from(await wb.xlsx.writeBuffer()));
const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: typeof argb === 'string' ? { argb } : argb });
const d = (y, m, day) => new Date(Date.UTC(y, m - 1, day));

function png(w, h, pixel) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set(pixel(x, y), y * (w * 3 + 1) + 1 + x * 3);
  const chunk = (t, b) => {
    const c = Buffer.concat([Buffer.from(t), b]);
    const o = Buffer.alloc(c.length + 8);
    o.writeUInt32BE(b.length);
    c.copy(o, 4);
    o.writeUInt32BE(crc32(c), c.length + 4);
    return o;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
const logo = png(120, 60, (x, y) =>
  x > 10 && x < 50 && y > 10 && y < 50 ? [255, 192, 0] : (x - 85) ** 2 + (y - 30) ** 2 < 400 ? [192, 0, 0] : [31, 78, 121],
);

/** Sunting XML di dalam file yang sudah jadi. */
function edit(src, dst, edits, extra = {}) {
  const z = unzipSync(readFileSync(path(src)));
  for (const [n, fn] of Object.entries(edits)) z[n] = strToU8(fn(strFromU8(z[n])));
  for (const [n, v] of Object.entries(extra)) z[n] = typeof v === 'string' ? strToU8(v) : v;
  writeFileSync(path(dst), zipSync(z));
}

async function formats() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Format');
  ws.getColumn(1).width = 22;
  ws.getColumn(2).width = 26;
  const rows = [
    ['Ribuan', 1234567.891, '#,##0'],
    ['Desimal', 1234.5, '#,##0.00'],
    ['Persen', 0.1234, '0.0%'],
    ['Rupiah', 1500000, '"Rp"#,##0'],
    ['Rupiah locale', 1500000, '[$Rp-421]#,##0'],
    ['Akuntansi', -2500, '_-* #,##0.00_-;-* #,##0.00_-;_-* "-"??_-;_-@_-'],
    ['Tanggal', 46096, 'dd/mm/yyyy'],
    ['Tanggal panjang', 46096, 'd mmmm yyyy'],
    ['Jam', 0.75, 'hh:mm'],
    ['Durasi', 1.5, '[h]:mm:ss'],
    ['Merah negatif', -12, '#,##0;[Red]-#,##0'],
    ['Kondisi', 120, '[Blue][>100]0" besar";[Red]0" kecil"'],
    ['Pecahan', 1.25, '# ?/?'],
    ['Ilmiah', 123456, '0.00E+00'],
    ['Teks', 'abc', '"<"@">"'],
    ['Nol depan', 42, '00000'],
    ['General besar', 123456789012, 'General'],
    ['General desimal', 0.1 + 0.2, 'General'],
    ['Boolean', true, 'General'],
    ['Error', { formula: '1/0', result: { error: '#DIV/0!' } }, 'General'],
    ['Tanggal bawaan', 46096, 'mm-dd-yy'],
  ];
  for (const [a, v, f] of rows) ws.addRow([a, v]).getCell(2).numFmt = f;
  await save(wb, 'formats.xlsx');
}

async function styles() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Gaya');
  for (let c = 1; c < 7; c++) ws.getColumn(c).width = 18;
  const put = (a, v, s) => {
    const c = ws.getCell(a);
    c.value = v;
    Object.assign(c, s);
  };
  const base = { name: 'Calibri', size: 11 };
  [
    ['Tebal', { bold: true }],
    ['Miring', { italic: true }],
    ['Garis bawah', { underline: true }],
    ['Garis bawah dobel', { underline: 'double' }],
    ['Coret', { strike: true }],
    ['Merah 16', { color: { argb: 'FFC00000' }, size: 16 }],
    ['Arial', { name: 'Arial' }],
    ['Times', { name: 'Times New Roman' }],
    ['Courier', { name: 'Courier New' }],
    ['Superskrip', { vertAlign: 'superscript' }],
  ].forEach(([t, f], i) => put(`A${i + 1}`, t, { font: { ...base, ...f } }));
  ['FFFFFF00', 'FF1F4E79', 'FFE2EFDA'].forEach((c, i) =>
    put(`B${i + 1}`, c.slice(2), { fill: fill(c), font: { ...base, color: { argb: i === 1 ? 'FFFFFFFF' : 'FF000000' } } }),
  );
  [
    [4, 0],
    [4, 0.7999],
    [4, 0.5999],
    [4, 0.3999],
    [4, -0.25],
    [4, -0.5],
    [9, 0.3999],
    [0, -0.15],
    [1, 0.5],
  ].forEach(([theme, tint], i) => put(`B${i + 4}`, `tema ${theme} ${tint}`, { fill: fill({ theme, tint }) }));
  [
    'thin',
    'medium',
    'thick',
    'double',
    'hair',
    'dotted',
    'dashed',
    'dashDot',
    'dashDotDot',
    'mediumDashed',
    'mediumDashDot',
    'mediumDashDotDot',
    'slantDashDot',
  ].forEach((s, i) => {
    const e = { style: s, color: { argb: 'FF1F4E79' } };
    put(`D${i * 2 + 2}`, s, { border: { top: e, left: e, bottom: e, right: e } });
  });
  [
    [1, 0],
    [0, 1],
    [1, 1],
  ].forEach(([up, down], i) =>
    put(`F${i * 2 + 2}`, `diagonal ${i + 1}`, {
      border: { diagonal: { up: !!up, down: !!down, style: 'thin', color: { argb: 'FFC00000' } } },
    }),
  );
  let r = 13;
  for (const [t, a] of [
    ['kiri', { horizontal: 'left' }],
    ['tengah', { horizontal: 'center' }],
    ['kanan', { horizontal: 'right' }],
    ['indent 3', { horizontal: 'left', indent: 3 }],
    ['atas', { vertical: 'top' }],
    ['tengah v', { vertical: 'middle' }],
    ['wrap teks yang cukup panjang supaya turun baris', { wrapText: true }],
    ['rotasi 45', { textRotation: 45 }],
    ['rotasi -90', { textRotation: -90 }],
    ['tegak', { textRotation: 'vertical' }],
    ['shrink teks yang panjang sekali di sini', { shrinkToFit: true }],
  ]) {
    ws.getRow(r).height = 48;
    put(`A${r}`, t, { alignment: a });
    r++;
  }
  ws.getCell(`A${r}`).value = {
    richText: [
      { text: 'Biasa ' },
      { font: { bold: true, color: { argb: 'FFFF0000' }, size: 11, name: 'Calibri' }, text: 'tebal merah' },
      { text: ' lalu ' },
      { font: { italic: true, size: 14, name: 'Calibri' }, text: 'miring' },
    ],
  };
  ws.getCell(`A${r + 1}`).value = 'Teks panjang yang meluber ke sel kosong di sebelahnya sampai jauh';
  ws.getCell(`A${r + 2}`).value = 'Teks panjang yang terpotong karena sebelahnya isi';
  ws.getCell(`B${r + 2}`).value = 'isi';
  ws.getColumn(3).width = 6;
  ws.getCell(`C${r + 3}`).value = 123456789.123;
  ws.getCell(`C${r + 3}`).numFmt = '#,##0.00';
  await save(wb, 'styles.xlsx');
}

async function layout() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Tata letak', { views: [{ state: 'frozen', xSplit: 1, ySplit: 3 }] });
  ws.mergeCells('A1:E2');
  const t = ws.getCell('A1');
  t.value = 'Judul digabung';
  t.alignment = { horizontal: 'center', vertical: 'middle' };
  t.font = { bold: true, name: 'Calibri', size: 11 };
  t.fill = fill('FFD9E1F2');
  [5.7109375, 10.7109375, 20.7109375, 9.140625, 30.7109375].forEach((w, c) => {
    ws.getColumn(c + 1).width = w;
    ws.getCell(3, c + 1).value = w;
  });
  [12, 15, 20, 30, 45].forEach((h, i) => {
    ws.getRow(i + 4).height = h;
    ws.getCell(i + 4, 1).value = h;
  });
  ws.getCell('G3').value = 'tersembunyi';
  ws.getColumn(7).hidden = true;
  ws.getCell('A10').value = 'baris tersembunyi';
  ws.getRow(10).hidden = true;
  for (let r = 12; r < 60; r++) {
    ws.getCell(r, 1).value = r;
    ws.getCell(r, 8).value = `H${r}`;
  }
  const w2 = wb.addWorksheet('Tanpa garis', {
    views: [{ showGridLines: false, zoomScale: 120 }],
    properties: { tabColor: { argb: 'FFC00000' } },
  });
  w2.getCell('B2').value = 'garis grid mati';
  wb.addWorksheet('Rahasia', { state: 'hidden' }).getCell('A1').value = 'sheet tersembunyi';
  wb.addWorksheet('Tab hijau', { properties: { tabColor: { argb: 'FF107C41' } } }).getCell('A1').value = 'x';
  await save(wb, 'layout.xlsx');
}

async function condfmt() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('CF');
  const red = { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFC7CE' } }, font: { color: { argb: 'FF9C0006' } } },
    grn = { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFC6EFCE' } }, font: { color: { argb: 'FF006100' }, bold: true } };
  const heads = ['> 50', '3 warna', '2 warna', 'Batang', '3 ikon', '5 ikon', 'Teks', 'Top 3', 'Rumus', 'Rata2', 'Antara', 'Duplikat'];
  ws.addRow(heads);
  const names = ['Budi', 'Ani', 'Citra', 'Budi', 'Dewi', 'Eko', 'Ani', 'Fani', 'Gita', 'Hadi'];
  for (let r = 0; r < 10; r++) ws.addRow(heads.map((_, c) => (c === 6 || c === 11 ? names[r] : (r * 37 + c * 13) % 100)));
  const cf = (c, rule) => ws.addConditionalFormatting({ ref: `${c}2:${c}11`, rules: [rule] });
  cf('A', { type: 'cellIs', operator: 'greaterThan', formulae: [50], style: red });
  cf('B', {
    type: 'colorScale',
    cfvo: [{ type: 'min' }, { type: 'percentile', value: 50 }, { type: 'max' }],
    color: [{ argb: 'FFF8696B' }, { argb: 'FFFFEB84' }, { argb: 'FF63BE7B' }],
  });
  cf('C', { type: 'colorScale', cfvo: [{ type: 'min' }, { type: 'max' }], color: [{ argb: 'FFFFFFFF' }, { argb: 'FF107C41' }] });
  cf('D', { type: 'dataBar', cfvo: [{ type: 'min' }, { type: 'max' }], color: { argb: 'FF638EC6' } });
  cf('E', {
    type: 'iconSet',
    iconSet: '3TrafficLights',
    cfvo: [
      { type: 'percent', value: 0 },
      { type: 'percent', value: 33 },
      { type: 'percent', value: 67 },
    ],
  });
  cf('F', { type: 'iconSet', iconSet: '5Arrows', cfvo: [0, 20, 40, 60, 80].map((value) => ({ type: 'percent', value })) });
  cf('G', { type: 'containsText', operator: 'containsText', text: 'i', style: grn });
  cf('H', { type: 'top10', rank: 3, percent: false, bottom: false, style: grn });
  cf('I', { type: 'expression', formulae: ['MOD(I2,2)=0'], style: grn });
  cf('J', { type: 'aboveAverage', aboveAverage: true, style: grn });
  cf('K', { type: 'cellIs', operator: 'between', formulae: [20, 60], style: red });
  await save(wb, 'condfmt.xlsx');
  edit('condfmt.xlsx', 'condfmt.xlsx', {
    'xl/worksheets/sheet1.xml': (s) =>
      s.replace(
        '<conditionalFormatting',
        '<conditionalFormatting sqref="L2:L11"><cfRule type="duplicateValues" dxfId="0" priority="99"/></conditionalFormatting><conditionalFormatting',
      ),
  });
}

async function table() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Tabel');
  for (let c = 1; c < 8; c++) ws.getColumn(c).width = 13;
  const rows = [
    ['Pulpen', 12, 3500],
    ['Buku', 40, 6000],
    ['Map', 7, 2500],
    ['Lem', 22, 4000],
    ['Spidol', 31, 9000],
    ['Kertas', 18, 1200],
  ];
  ws.addTable({
    name: 'Stok',
    ref: 'A1',
    headerRow: true,
    totalsRow: true,
    style: { theme: 'TableStyleMedium7', showRowStripes: true },
    columns: [
      { name: 'Barang', totalsRowLabel: 'Total', filterButton: true },
      { name: 'Jumlah', totalsRowFunction: 'sum', filterButton: true },
      { name: 'Harga', totalsRowFunction: 'none', filterButton: true },
    ],
    rows,
  });
  ws.getCell('B8').value = { formula: 'SUBTOTAL(109,Stok[Jumlah])', result: 130 };
  ws.addTable({
    name: 'Kedua',
    ref: 'E1',
    headerRow: true,
    style: { theme: 'TableStyleLight9', showRowStripes: true },
    columns: [{ name: 'A' }, { name: 'B' }, { name: 'C' }],
    rows,
  });
  const w2 = wb.addWorksheet('Filter');
  w2.addRow(['Kota', 'Nilai']);
  for (let i = 0; i < 10; i++) {
    const r = w2.addRow([i % 2 ? 'Cimahi' : 'Bandung', i * 10]);
    if (i % 2) r.hidden = true;
  }
  w2.autoFilter = 'A1:B11';
  const w3 = wb.addWorksheet('Validasi');
  for (let c = 1; c < 4; c++) w3.getColumn(c).width = 22;
  w3.getCell('A1').value = 'Pilih';
  w3.getCell('A2').value = 'Ya';
  for (let r = 2; r < 7; r++) {
    w3.getCell(`A${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Ya,Tidak,Mungkin"'] };
    w3.getCell(`B${r}`).dataValidation = { type: 'whole', operator: 'between', formulae: [1, 10] };
  }
  w3.getCell('B2').value = 5;
  const link = { font: { name: 'Calibri', size: 11, underline: true, color: { argb: 'FF0563C1' } } };
  Object.assign(w3.getCell('C2'), { value: { text: 'Situs contoh', hyperlink: 'https://example.com/' } }, link);
  Object.assign(w3.getCell('C3'), { value: { text: 'Ke tabel', hyperlink: "#'Tabel'!A1" } }, link);
  Object.assign(w3.getCell('C4'), { value: { text: 'bahaya', hyperlink: 'javascript:alert(1)' } }, link);
  w3.getCell('A4').value = 'ada catatan';
  w3.getCell('A4').note = 'Catatan untuk sel ini';
  await save(wb, 'table.xlsx');
  edit('table.xlsx', 'table.xlsx', {
    'xl/worksheets/sheet2.xml': (s) =>
      s.replace(
        '<autoFilter ref="A1:B11"/>',
        '<autoFilter ref="A1:B11"><filterColumn colId="0"><filters><filter val="Bandung"/></filters></filterColumn></autoFilter>',
      ),
  });
}

async function drawings() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Gambar');
  const id = wb.addImage({ buffer: logo, extension: 'png' });
  ws.addImage(id, { tl: { col: 1, row: 1 }, ext: { width: 120, height: 60 } });
  ws.addImage(id, { tl: { col: 5, row: 1 }, br: { col: 9, row: 8 } });
  const g = wb.addWorksheet('Grafik');
  g.addRow(['Bulan', 'Bandung', 'Cimahi', 'X']);
  ['Jan', 'Feb', 'Mar', 'Apr', 'Mei'].forEach((m, i) =>
    g.addRow([m, [30, 45, 28, 60, 52][i], [20, 35, 40, 38, 47][i], [1, 2.5, 3, 4.2, 5][i]]),
  );
  const s = wb.addWorksheet('Sparkline');
  [
    [3, 8, 5, 12, 9, 15, 11, 18],
    [4, -2, 7, 5, -3, 9, 6, 2],
    [1, -1, 1, 1, -1, 1, -1, 1],
  ].forEach((r) => s.addRow(r));
  await save(wb, 'drawings.xlsx');
  const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"',
    C = 'http://schemas.openxmlformats.org/drawingml/2006/chart',
    R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"',
    X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const cats = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei'],
    vals = { B: [30, 45, 28, 60, 52], C: [20, 35, 40, 38, 47], D: [1, 2.5, 3, 4.2, 5] };
  const num = (col) =>
    `<c:numRef><c:f>Grafik!$${col}$2:$${col}$6</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="5"/>${vals[col].map((v, i) => `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join('')}</c:numCache></c:numRef>`;
  const str = `<c:strRef><c:f>Grafik!$A$2:$A$6</c:f><c:strCache><c:ptCount val="5"/>${cats.map((v, i) => `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join('')}</c:strCache></c:strRef>`;
  const ser = (i, col, xy) =>
    `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>Grafik!$${col}$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${col === 'B' ? 'Bandung' : 'Cimahi'}</c:v></c:pt></c:strCache></c:strRef></c:tx>${xy ? `<c:xVal>${num('D')}</c:xVal><c:yVal>${num(col)}</c:yVal>` : `<c:cat>${str}</c:cat><c:val>${num(col)}</c:val>`}</c:ser>`;
  const ax = '<c:axId val="1"/><c:axId val="2"/>';
  const axes = (k = 'catAx', cp = 'b', vp = 'l') =>
    `<c:${k}><c:axId val="1"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${cp}"/><c:crossAx val="2"/></c:${k}><c:valAx><c:axId val="2"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${vp}"/><c:majorGridlines/><c:crossAx val="1"/></c:valAx>`;
  const kinds = {
    column: `<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/>${ser(0, 'B')}${ser(1, 'C')}<c:gapWidth val="150"/>${ax}</c:barChart>${axes()}`,
    bar: `<c:barChart><c:barDir val="bar"/><c:grouping val="stacked"/>${ser(0, 'B')}${ser(1, 'C')}<c:overlap val="100"/>${ax}</c:barChart>${axes('catAx', 'l', 'b')}`,
    line: `<c:lineChart><c:grouping val="standard"/>${ser(0, 'B')}${ser(1, 'C')}${ax}</c:lineChart>${axes()}`,
    pie: `<c:pieChart><c:varyColors val="1"/>${ser(0, 'B')}</c:pieChart>`,
    area: `<c:areaChart><c:grouping val="standard"/>${ser(0, 'C')}${ax}</c:areaChart>${axes()}`,
    scatter: `<c:scatterChart><c:scatterStyle val="lineMarker"/>${ser(0, 'B', 1)}${ser(1, 'C', 1)}${ax}</c:scatterChart>${axes('valAx')}`,
    bar3d: `<c:bar3DChart><c:barDir val="col"/><c:grouping val="clustered"/>${ser(0, 'B')}${ax}</c:bar3DChart>${axes()}`,
  };
  const names = Object.keys(kinds),
    extra = {};
  let anchors = '',
    rels = '',
    ct = '';
  names.forEach((k, i) => {
    extra[`xl/charts/chart${i + 1}.xml`] =
      `${X}<c:chartSpace xmlns:c="${C}" ${A} ${R}><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>Penjualan ${k}</a:t></a:r></a:p></c:rich></c:tx></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>${kinds[k]}</c:plotArea><c:legend><c:legendPos val="b"/></c:legend><c:plotVisOnly val="1"/></c:chart></c:chartSpace>`;
    const c = 5 + (i % 2) * 8,
      r = Math.floor(i / 2) * 16;
    anchors += `<xdr:twoCellAnchor><xdr:from><xdr:col>${c}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${r}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${c + 7}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${r + 15}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${i + 2}" name="Chart ${i + 1}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="${C}"><c:chart xmlns:c="${C}" r:id="rId${i + 1}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`;
    rels += `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart${i + 1}.xml"/>`;
    ct += `<Override PartName="/xl/charts/chart${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`;
  });
  anchors += `<xdr:twoCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>95250</xdr:colOff><xdr:row>8</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>3</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>12</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:sp macro="" textlink=""><xdr:nvSpPr><xdr:cNvPr id="90" name="Kotak"/><xdr:cNvSpPr txBox="1"/></xdr:nvSpPr><xdr:spPr><a:prstGeom prst="roundRect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="FFF2CC"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="BF9000"/></a:solidFill></a:ln></xdr:spPr><xdr:txBody><a:bodyPr/><a:p><a:r><a:rPr sz="1100" b="1"/><a:t>Kotak teks sederhana</a:t></a:r></a:p></xdr:txBody></xdr:sp><xdr:clientData/></xdr:twoCellAnchor>`;
  extra['xl/drawings/drawing9.xml'] =
    `${X}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" ${A} ${R}>${anchors}</xdr:wsDr>`;
  extra['xl/drawings/_rels/drawing9.xml.rels'] =
    `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>`;
  extra['xl/worksheets/_rels/sheet2.xml.rels'] =
    `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing9.xml"/></Relationships>`;
  ct += '<Override PartName="/xl/drawings/drawing9.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
  const M = 'http://schemas.microsoft.com/office/excel/2006/main';
  const grp = (t, r) =>
    `<x14:sparklineGroup${t ? ` type="${t}"` : ''} displayEmptyCellsAs="gap" negative="1"><x14:colorSeries rgb="FF376092"/><x14:colorNegative rgb="FFD00000"/><x14:sparklines><x14:sparkline><xm:f>Sparkline!A${r}:H${r}</xm:f><xm:sqref>I${r}</xm:sqref></x14:sparkline></x14:sparklines></x14:sparklineGroup>`;
  edit(
    'drawings.xlsx',
    'drawings.xlsx',
    {
      '[Content_Types].xml': (x) => x.replace('</Types>', ct + '</Types>'),
      'xl/worksheets/sheet2.xml': (x) => x.replace('</worksheet>', '<drawing r:id="rId1"/></worksheet>'),
      'xl/worksheets/sheet3.xml': (x) =>
        x.replace(
          '</worksheet>',
          `<extLst><ext uri="{05C60535-1F16-4fd2-B633-F4F36F0B64E0}" xmlns:x14="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main"><x14:sparklineGroups xmlns:xm="${M}">${grp('', 1)}${grp('column', 2)}${grp('stacked', 3)}</x14:sparklineGroups></ext></extLst></worksheet>`,
        ),
    },
    extra,
  );
}

async function formulas() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Rumus');
  const l = wb.addWorksheet('Lain');
  l.getCell('A1').value = 'dari lain';
  for (let i = 1; i <= 5; i++) ws.getCell(`A${i}`).value = i;
  ws.getCell('B1').value = { formula: 'A1*2', result: 2, shareType: 'shared', ref: 'B1:B5' };
  for (let i = 2; i <= 5; i++) ws.getCell(`B${i}`).value = { sharedFormula: 'B1', result: i * 2 };
  ws.getCell('C1').value = { formula: 'SUM(A1:A5)', result: 15 };
  ws.getCell('D1').value = { formula: 'A1:A3*10', result: 10, shareType: 'array', ref: 'D1:D3' };
  ws.getCell('D2').value = 20;
  ws.getCell('D3').value = 30;
  ws.getCell('F1').value = { formula: '_xlfn.XLOOKUP(3,A1:A5,B1:B5)', result: 6 };
  ws.getCell('G1').value = { formula: 'Lain!A1', result: 'dari lain' };
  ws.getCell('H1').value = { formula: 'SUM(Data)', result: 15 };
  ws.getCell('I1').value = { formula: 'CUBEVALUE("x","y")', result: 99 };
  wb.definedNames.add('Rumus!$A$1:$A$5', 'Data');
  await save(wb, 'formulas.xlsx');
  const w = new ExcelJS.Workbook();
  w.properties.date1904 = true;
  const s = w.addWorksheet('Tanggal');
  s.getColumn(1).width = 14;
  s.getCell('A1').value = d(2026, 3, 15);
  s.getCell('A1').numFmt = 'dd/mm/yyyy';
  await save(w, 'date1904.xlsx');
}

async function office() {
  let wb = new ExcelJS.Workbook();
  let ws = wb.addWorksheet('Gaji Maret', { views: [{ state: 'frozen', xSplit: 2, ySplit: 4 }] });
  const thin = { style: 'thin' },
    border = { top: thin, left: thin, bottom: thin, right: thin },
    cal = { name: 'Calibri', size: 11 };
  [5, 22, 16, 16, 16, 16, 16, 16].forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });
  ws.mergeCells('A1:H1');
  Object.assign(ws.getCell('A1'), {
    value: 'PT Contoh Sejahtera',
    font: { ...cal, bold: true, size: 16 },
    alignment: { horizontal: 'center' },
  });
  ws.mergeCells('A2:H2');
  Object.assign(ws.getCell('A2'), { value: 'Daftar gaji Maret 2026', alignment: { horizontal: 'center' } });
  ['No', 'Nama', 'Divisi', 'Tgl masuk', 'Gaji pokok', 'Tunjangan', 'Potongan', 'Diterima'].forEach((v, i) =>
    Object.assign(ws.getCell(4, i + 1), {
      value: v,
      border,
      font: { ...cal, bold: true, color: { argb: 'FFFFFFFF' } },
      fill: fill('FF1F4E79'),
      alignment: { horizontal: 'center' },
    }),
  );
  const ppl = [
    'Budi Santoso',
    'Ani Lestari',
    'Citra Dewi',
    'Dedi Kurnia',
    'Eka Putri',
    'Fajar Nugroho',
    'Gita Savitri',
    'Hadi Wijaya',
    'Indah Permata',
    'Joko Susilo',
    'Kartika Sari',
    'Lukman Hakim',
  ];
  const sum = [0, 0, 0, 0];
  ppl.forEach((n, i) => {
    const r = 5 + i,
      g = 4000000 + i * 350000,
      t = 500000 + (i % 3) * 250000,
      p = 100000 + (i % 4) * 50000;
    [g, t, p, g + t - p].forEach((v, k) => {
      sum[k] += v;
    });
    [
      i + 1,
      n,
      ['Keuangan', 'Gudang', 'Penjualan'][i % 3],
      d(2015 + (i % 9), 1 + (i % 12), 3 + i),
      g,
      t,
      p,
      { formula: `E${r}+F${r}-G${r}`, result: g + t - p },
    ].forEach((v, c) =>
      Object.assign(ws.getCell(r, c + 1), { value: v, border, numFmt: c === 3 ? 'dd/mm/yyyy' : c > 3 ? '"Rp"#,##0' : 'General' }),
    );
  });
  ws.mergeCells('A17:D17');
  for (let c = 1; c <= 8; c++)
    Object.assign(ws.getCell(17, c), { border, font: { ...cal, bold: true }, fill: fill('FFD9E1F2'), numFmt: '"Rp"#,##0' });
  ws.getCell('A17').value = 'Total';
  ['E', 'F', 'G', 'H'].forEach((c, i) => {
    ws.getCell(`${c}17`).value = { formula: `SUM(${c}5:${c}16)`, result: sum[i] };
  });
  await save(wb, 'slip-gaji.xlsx');

  wb = new ExcelJS.Workbook();
  ws = wb.addWorksheet('Penjualan', { views: [{ state: 'frozen', ySplit: 1 }] });
  for (let c = 1; c <= 7; c++) ws.getColumn(c).width = 14;
  const head = (s, vals) =>
    vals.forEach((v, i) =>
      Object.assign(s.getCell(1, i + 1), {
        value: v,
        font: { ...cal, bold: true },
        fill: fill('FFE2EFDA'),
        border: { bottom: { style: 'medium' } },
      }),
    );
  head(ws, ['Tanggal', 'Cabang', 'Kode', 'Barang', 'Jumlah', 'Harga', 'Total Harga']);
  const items = [
    ['BRG-01', 'Pulpen', 3500],
    ['BRG-02', 'Buku tulis', 6000],
    ['BRG-03', 'Map plastik', 2500],
    ['BRG-04', 'Spidol', 9000],
  ];
  for (let i = 0; i < 60; i++) {
    const [k, n, p] = items[(i * 7) % 4],
      q = 1 + ((i * 13) % 20),
      r = ws.addRow([
        new Date(Date.UTC(2026, 0, 1 + i * 2)),
        ['Bandung', 'Cimahi', 'Garut'][(i * 5 + Math.floor(i / 4)) % 3],
        k,
        n,
        q,
        p,
        { formula: `E${i + 2}*F${i + 2}`, result: q * p },
      ]);
    r.getCell(1).numFmt = 'dd/mm/yyyy';
    r.getCell(6).numFmt = r.getCell(7).numFmt = '#,##0';
  }
  ws.autoFilter = 'A1:G61';
  ws.addConditionalFormatting({
    ref: 'E2:E61',
    rules: [{ type: 'dataBar', cfvo: [{ type: 'min' }, { type: 'max' }], color: { argb: 'FF63C384' } }],
  });
  ws.addImage(wb.addImage({ buffer: logo, extension: 'png' }), { tl: { col: 10, row: 2 }, ext: { width: 120, height: 60 } });
  const m = wb.addWorksheet('Master');
  for (let c = 1; c <= 4; c++) m.getColumn(c).width = 16;
  head(m, ['Kode', 'Nama Barang', 'Pemasok', 'Stok']);
  items.slice(0, 3).forEach(([k, n], i) => m.addRow([k, n, ['CV Maju', 'Toko Abadi', 'UD Jaya'][i], 100 + i * 20]));
  await save(wb, 'stok-barang.xlsx');

  wb = new ExcelJS.Workbook();
  ws = wb.addWorksheet('Nilai');
  ws.getColumn(1).width = 24;
  ws.getRow(1).height = 30;
  ['Nama siswa', 'Kelas', 'Tugas', 'UTS', 'UAS', 'Nilai akhir'].forEach((v, i) =>
    Object.assign(ws.getCell(1, i + 1), {
      value: v,
      font: { ...cal, bold: true },
      border,
      fill: fill('FFFFF2CC'),
      alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
    }),
  );
  for (let i = 0; i < 30; i++) {
    const a = 60 + ((i * 7) % 40),
      u = 50 + ((i * 11) % 50),
      s = 55 + ((i * 13) % 45),
      r = i + 2;
    ws.addRow([
      `Siswa ${String(i + 1).padStart(2, '0')}${i % 9 ? '' : '  '}`,
      '7' + 'ABC'[i % 3],
      a,
      i === 4 || i === 9 ? String(u) : u,
      s,
      { formula: `ROUND(C${r}*0.3+D${r}*0.3+E${r}*0.4,1)`, result: Math.round((a * 0.3 + u * 0.3 + s * 0.4) * 10) / 10 },
    ]);
  }
  ws.addConditionalFormatting({
    ref: 'F2:F31',
    rules: [
      {
        type: 'colorScale',
        cfvo: [{ type: 'min' }, { type: 'percentile', value: 50 }, { type: 'max' }],
        color: [{ argb: 'FFF8696B' }, { argb: 'FFFFEB84' }, { argb: 'FF63BE7B' }],
      },
    ],
  });
  await save(wb, 'rekap-nilai.xlsx');

  edit(
    'stok-barang.xlsx',
    'makro.xlsm',
    {
      '[Content_Types].xml': (s) =>
        s
          .replace(
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml',
            'application/vnd.ms-excel.sheet.macroEnabled.main+xml',
          )
          .replace('<Override', '<Default Extension="bin" ContentType="application/vnd.ms-office.vbaProject"/><Override'),
      'xl/_rels/workbook.xml.rels': (s) =>
        s.replace(
          '</Relationships>',
          '<Relationship Id="rId99" Type="http://schemas.microsoft.com/office/2006/relationships/vbaProject" Target="vbaProject.bin"/></Relationships>',
        ),
    },
    { 'xl/vbaProject.bin': Uint8Array.from({ length: 1024 }, (_, i) => i % 256) },
  );
}

for (const f of [formats, styles, layout, condfmt, table, drawings, formulas, office]) await f();
writeFileSync(
  path('penjualan.csv'),
  'Tanggal;Cabang;Total\n03/04/2026;Bandung;1.234.567,50\n25/04/2026;Cimahi;2.000,00\n26/04/2026;=CMD();-500,25\n',
);
