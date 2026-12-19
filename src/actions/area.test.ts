import { expect, test } from 'vitest';
import { errors, run, setup, source, warns } from '../../tests/harness';
import { blockOf } from './area';
import average from './hitung/average';
import maxMin from './hitung/max-min';
import sum from './hitung/sum';
import distinct from './syarat/count-distinct';

const Nilai = [['Nama', 'Tugas', 'UTS', 'UAS', 'Rata'], ['A', 60, 70, 80, null], ['B', 90, 50, 10, null], ['C', 100, '75', 'izin', null]];
const block = (r1: number, c1: number, r2: number, c2: number, wholeColumn = false) => {
  const src = source({ Nilai }), { ctx } = setup(average, { Nilai }, {}), rows = src.data('Nilai')!.cellData;
  return blockOf({ r1, c1, r2, c2, wholeColumn }, ctx.table, (x) => Object.keys(rows).flatMap((r) => Object.keys(rows[r]).map((c) => ({ r: +r, c: +c }))).filter((p) => p.r >= x.r1 && p.r <= x.r2 && p.c >= x.c1 && p.c <= x.c2));
};

test('satu baris beserta sel kosong di ujungnya', () => expect(block(1, 1, 1, 4)).toEqual({ value: 'B2:D2', blank: { r: 1, c: 4 } }));
test('sebagian kolom beserta sel kosong di bawahnya', () => expect(block(2, 1, 4, 1)).toEqual({ value: 'B3:B4', blank: { r: 4, c: 1 } }));
test('beberapa baris: sel kosong dibuang, tempat hasil tidak ditebak', () => expect(block(1, 1, 3, 4)).toEqual({ value: 'B2:D4' }));
test('judul kolom, kolom penuh, dan semua isi kolom jadi kolomnya', () => { for (const b of [block(0, 2, 0, 2), block(0, 2, 999, 2, true), block(1, 2, 3, 2), block(0, 2, 3, 2)]) expect(b).toEqual({ value: 2 }); });
test('blok kosong ditolak', () => expect(block(8, 1, 9, 3)).toBeNull());

const at = (r: number, c: number) => ({ dest: { type: 'cell' as const, sheet: 'Nilai', r, c } });
test('rata-rata satu baris masuk ke sel kosongnya, tanpa label', async () => { const r = await run(average, { Nilai }, { kolom: 'B2:D2' }, at(1, 4)); expect(r.out).toEqual([[70]]); expect(r.plan.formulas).toEqual(['=AVERAGE($B$2:$D$2)']); expect(r.plan.patches).toHaveLength(1); expect(r.explain).toContain('sel B2:D2'); });
test('satu baris tanpa sel kosong: hasil di samping tabel', async () => { const r = await run(sum, { Nilai }, { kolom: 'B3:D3' }); expect(r.out).toEqual([['Total B3:D3', 150]]); });
test('hitung macam nilai di blok persegi', async () => { const r = await run(distinct, { Nilai: [['A', 'B'], [1, 2], [2, 3]] }, { kolom: 'A2:B3' }); expect(r.out[0]![1]).toBe(3); });
test('angka berupa teks di dalam blok diperingatkan, blok tanpa angka dihentikan', () => { expect(warns(average, { Nilai }, { kolom: 'B4:D4' }).join()).toContain('1 angka di sel B4:D4'); expect(errors(average, { Nilai }, { kolom: 'C4:D4' }).join()).toContain('Tidak ada angka'); });
test('hasil tidak boleh menimpa isi sel lain atau masuk ke bloknya sendiri', async () => {
  await expect(run(maxMin, { Nilai }, { kolom: 'B2:D2' }, at(0, 5))).resolves.toBeTruthy();
  await expect(run(maxMin, { Nilai }, { kolom: 'B2:C2' }, at(1, 4))).resolves.toBeTruthy();
  await expect(run(maxMin, { Nilai }, { kolom: 'B2:C2' }, at(4, 0))).resolves.toBeTruthy();
  await expect(run(average, { Nilai }, { kolom: 'B2:C2' }, at(2, 1))).rejects.toThrow('B3 sudah ada isinya');
  await expect(run(average, { Nilai }, { kolom: 'B2:E3' }, at(1, 4))).rejects.toThrow('ikut dihitung');
  await expect(run(maxMin, { Nilai: [...Nilai, [], ['', '', 'catatan']] }, { kolom: 'B2:D2' }, at(4, 1))).rejects.toThrow('C6 sudah ada isinya');
});
