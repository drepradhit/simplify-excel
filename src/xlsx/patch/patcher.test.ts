import { readFileSync, readdirSync } from 'node:fs';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { applyPatches, blankPackage } from './patcher';
import { convert } from '../read/convert';
import { openPackage } from '../read/package';
import { FILE_PREFIX, fromFileFormula, localizeFormula, shiftFormula, toFileFormula } from '../formula';
import type { Patch } from './types';

const read = (n: string) => new Uint8Array(readFileSync(`fixtures/${n}`));
const files = readdirSync('fixtures').filter((f) => /\.xls[xm]$/.test(f));
const diff = (a: Uint8Array, b: Uint8Array) => {
  const x = unzipSync(a),
    y = unzipSync(b);
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter((k) => !x[k] || !y[k] || Buffer.compare(x[k], y[k])).sort();
};
const first = (n: string) => {
  const c = convert(openPackage(read(n)));
  return c.data.sheets[c.data.sheetOrder[0]!]!.name!;
};

describe('file asli tetap utuh', () => {
  it.each(files)('%s: tanpa perubahan hasilnya identik', (n) => {
    const b = read(n);
    expect(applyPatches(b, []).bytes).toBe(b);
  });
  it.each(files)('%s: satu rumus hanya mengubah sheet itu dan workbook.xml', (n) => {
    const b = read(n),
      sheet = first(n);
    const { bytes, changed } = applyPatches(b, [{ type: 'setCell', sheet, r: 99, c: 11, f: '=SUM(A1:A5)', v: 3 }]);
    expect(diff(b, bytes)).toEqual(['xl/workbook.xml', 'xl/worksheets/sheet1.xml']);
    expect(changed.sort()).toEqual(diff(b, bytes));
    const c = convert(openPackage(bytes));
    expect(c.data.sheets[c.data.sheetOrder[0]!]!.cellData![99]![11]).toMatchObject({ f: '=SUM(A1:A5)', v: 3 });
  });
});

describe('patcher', () => {
  const out = (p: Patch[], n = 'stok-barang.xlsx') => {
    const r = applyPatches(read(n), p);
    return { ...r, z: Object.fromEntries(Object.entries(unzipSync(r.bytes)).map(([k, v]) => [k, strFromU8(v)])) };
  };
  it('memberi prefix fungsi baru, menandai hitung ulang, dan menjaga urutan sel', () => {
    const { z } = out([
      { type: 'setCell', sheet: 'Penjualan', r: 2, c: 8, f: '=XLOOKUP(C3,Master!A2:A4,Master!B2:B4,"<x>")', v: 'Spidol' },
      { type: 'setCell', sheet: 'Penjualan', r: 2, c: 7, v: ' a&b ' },
    ]);
    expect(z['xl/worksheets/sheet1.xml']).toContain(
      '<c r="H3" t="inlineStr"><is><t xml:space="preserve"> a&amp;b </t></is></c><c r="I3" t="str"><f>_xlfn.XLOOKUP(C3,Master!A2:A4,Master!B2:B4,&quot;&lt;x&gt;&quot;)</f><v>Spidol</v></c></row>',
    );
    expect(z['xl/worksheets/sheet1.xml']).toContain('<dimension ref="A1:I61"/>');
    expect(z['xl/workbook.xml']).toContain('fullCalcOnLoad="1"');
  });
  it('menulis dynamic array lengkap dengan metadata', () => {
    const { z, changed } = out([
      { type: 'setCell', sheet: 'Master', r: 0, c: 6, f: '=SORT(A2:A4)', v: 'BRG-01', spill: { rows: 3, cols: 1 } },
    ]);
    expect(z['xl/worksheets/sheet2.xml']).toContain('cm="1"><f t="array" ref="G1:G3">_xlfn._xlws.SORT(A2:A4)</f>');
    expect(changed).toContain('xl/metadata.xml');
    expect(z['[Content_Types].xml']).toContain('/xl/metadata.xml');
    expect(z['xl/_rels/workbook.xml.rels']).toContain('sheetMetadata');
  });
  it('menambah sheet dan gaya tanpa mengubah gaya lama', () => {
    const old = strFromU8(unzipSync(read('stok-barang.xlsx'))['xl/styles.xml']!);
    const { z, bytes } = out([
      { type: 'addSheet', name: 'Rekap & total' },
      { type: 'setCell', sheet: 'Rekap & total', r: 0, c: 0, v: 'Cabang', style: { base: 0, bold: true } },
      { type: 'setCell', sheet: 'Rekap & total', r: 1, c: 0, v: 5, style: { base: 3, numFmt: '"Rp"#,##0' } },
      { type: 'setColumnWidth', sheet: 'Rekap & total', c: 0, px: 140 },
    ]);
    const xfs = /<cellXfs[^>]*>([\s\S]*)<\/cellXfs>/;
    expect(xfs.exec(z['xl/styles.xml']!)![1]!.startsWith(xfs.exec(old)![1]!)).toBe(true);
    const c = convert(openPackage(bytes)),
      s = c.data.sheets[c.data.sheetOrder.at(-1)!]!;
    expect(s.name).toBe('Rekap & total');
    expect(s.columnData![0]!.w).toBe(140);
    const st = (r: number) => c.data.styles[s.cellData![r]![0]!.s as string]!;
    expect(st(0).bl).toBe(1);
    expect(st(1).n!.pattern).toBe('"Rp"#,##0');
  });
  it('membuka shared formula kalau sel induknya ditimpa', () => {
    const c = convert(openPackage(out([{ type: 'setCell', sheet: 'Rumus', r: 0, c: 1, v: 7 }], 'formulas.xlsx').bytes));
    const d = c.data.sheets[c.data.sheetOrder[0]!]!.cellData!;
    expect(d[0]![1]!.f).toBeUndefined();
    expect(d[3]![1]!.f).toBe('=A4*2');
  });
  it('mengubah lebar satu kolom di dalam rentang cols', () => {
    const { z } = out([{ type: 'setColumnWidth', sheet: 'Penjualan', c: 2, px: 200 }]);
    expect([...z['xl/worksheets/sheet1.xml']!.matchAll(/<col [^>]*min="(\d+)" max="(\d+)"|<col [^>]*\/>/g)].length).toBe(3);
  });
  it('membuang calcChain beserta rujukannya', () => {
    const z = unzipSync(read('formulas.xlsx'));
    z['xl/calcChain.xml'] = strToU8('<calcChain/>');
    z['[Content_Types].xml'] = strToU8(
      strFromU8(z['[Content_Types].xml']!).replace('</Types>', '<Override PartName="/xl/calcChain.xml" ContentType="x"/></Types>'),
    );
    z['xl/_rels/workbook.xml.rels'] = strToU8(
      strFromU8(z['xl/_rels/workbook.xml.rels']!).replace(
        '</Relationships>',
        '<Relationship Id="rId77" Type="http://x/calcChain" Target="calcChain.xml"/></Relationships>',
      ),
    );
    const r = unzipSync(applyPatches(zipSync(z), [{ type: 'setCell', sheet: 'Rumus', r: 9, c: 9, f: '=1+1', v: 2 }]).bytes);
    expect(r['xl/calcChain.xml']).toBeUndefined();
    expect(strFromU8(r['[Content_Types].xml']!) + strFromU8(r['xl/_rels/workbook.xml.rels']!)).not.toContain('calcChain');
  });
  it('file kosong untuk CSV bisa dibaca kembali', () => {
    expect(convert(openPackage(blankPackage('Data'))).data.sheetOrder).toHaveLength(1);
  });
});

describe('rumus', () => {
  it.each(Object.entries(FILE_PREFIX))('prefix %s', (n, p) => {
    expect(toFileFormula(`=${n}(A1)`)).toBe(`${p}${n}(A1)`);
    expect(fromFileFormula(`${p}${n}(A1)`)).toBe(`${n}(A1)`);
  });
  it('tidak menyentuh teks, nama sheet, atau fungsi lama', () => {
    expect(toFileFormula(`='IFS(x)'!A1&"IFS("&SUM(A1)`)).toBe(`'IFS(x)'!A1&"IFS("&SUM(A1)`);
  });
  it('memberi prefix nama di LET dan LAMBDA', () => {
    expect(toFileFormula('=LET(x,1,x+XX1)')).toBe('_xlfn.LET(_xlpm.x,1,_xlpm.x+XX1)');
    expect(toFileFormula('=MAP(A1:A3,LAMBDA(a,a*2))')).toBe('_xlfn.MAP(A1:A3,_xlfn.LAMBDA(_xlpm.a,_xlpm.a*2))');
  });
  it('menggeser referensi', () => {
    expect(shiftFormula('A1+$B$2+LOG10(C3)+"A1"+Lain!D4+A:A+2:2', 1, 1)).toBe('B2+$B$2+LOG10(D4)+"A1"+Lain!E5+B:B+3:3');
    expect(shiftFormula('A1', -1, 0)).toBe('#REF!');
  });
  it('menulis pemisah titik koma', () => {
    expect(localizeFormula('=IF(A1>1.5,"a,b",{1,2;3,4})', ';')).toBe('=IF(A1>1,5;"a,b";{1\\2;3\\4})');
  });
});
