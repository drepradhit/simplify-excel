import { describe, expect, test } from 'vitest';
import { d, source, type Rows } from '../../tests/harness';
import { detectTable } from './table';
import { dateParts, numberStyle, parseDate, parseNumber } from './values';

describe('angka berupa teks', () => {
  test.each([['1.234.567,89', 'id', 1234567.89], ['1,234,567.89', 'en', 1234567.89], ['Rp 12.500,00', 'id', 12500], ['12,5', 'id', 12.5], ['12.5', 'en', 12.5], ['-1.000.000', 'id', -1000000], ['(2.500,5)', 'id', -2500.5], ['15,5%', 'id', 0.155]] as const)('%s dibaca %s', (s, style, n) => { expect(numberStyle(s)).toBe(style); expect(parseNumber(s, style)).toBeCloseTo(n, 10); });
  test('1.234 dan 1,234 ambigu', () => { expect(numberStyle('1.234')).toBe('ambiguous'); expect(numberStyle('1,234')).toBe('ambiguous'); });
  test.each(['081234567890', '3273010101900001', '00123', 'A-12', '12 buah', '', '1.23.4', '2026-01-02'])('%s bukan angka', (s) => expect(numberStyle(s)).toBeNull());
});
describe('tanggal berupa teks', () => {
  test('urutan jelas dan ambigu', () => { expect(dateParts('25/12/2026')?.order).toBe('dmy'); expect(dateParts('12/25/2026')?.order).toBe('mdy'); expect(dateParts('2026-03-04')?.order).toBe('ymd'); expect(dateParts('03/04/2026')?.order).toBe('ambiguous'); expect(dateParts('05/05/2026')?.order).toBe('dmy'); });
  test('tanggal yang tidak ada ditolak', () => { expect(dateParts('31/02/2026')).toBeNull(); expect(dateParts('32/01/2026')).toBeNull(); });
  test('nama bulan', () => { expect(parseDate('Senin, 17 Agustus 2026', 'dmy')).toBe(46251); expect(parseDate('5 Mei 26', 'dmy')).toBe(46147); });
});

const find = (rows: Rows) => detectTable(source({ Data: rows }), 'Data');
describe('batas tabel', () => {
  test('header di bawah judul laporan', () => { const t = find([['PT Contoh'], ['Periode', 'Maret 2026'], [], ['No', 'Nama', 'Total'], [1, 'A', 10], [2, 'B', 20]])!; expect([t.header, t.r1, t.r2, t.c1, t.c2]).toEqual([3, 4, 5, 0, 2]); });
  test('baris total dikeluarkan', () => { const t = find([['Nama', 'Total'], ['A', 1], ['B', 2], ['TOTAL', { f: '=SUM(B2:B3)', v: 3 }]])!; expect([t.r2, t.totals]).toEqual([2, 1]); });
  test('toko bernama "Total Jaya" bukan baris total', () => { const t = find([['Toko', 'Omzet'], ['A', 1], ['Total Jaya', 2]])!; expect([t.r2, t.totals]).toEqual([2, 0]); });
  test('catatan di bawah dua baris kosong tidak ikut', () => { const t = find([['Nama', 'X'], ['A', 1], [null], [null], ['Catatan: sementara']])!; expect(t.r2).toBe(1); });
  test('tabel tidak mulai dari kolom A, tabel kedua di samping tidak ikut', () => { const t = find([[null, 'Nama', 'X', null, 'Lain'], [null, 'A', 1, null, 5]])!; expect([t.c1, t.c2]).toEqual([1, 2]); });
  test('header kosong dan kembar diberi huruf kolom', () => { const t = find([['Nama', 'Harga', null, 'Harga'], ['A', 1, 'x', 2]])!; expect(t.columns.map((k) => k.label)).toEqual(['Nama', 'Harga (kolom B)', 'Kolom C', 'Harga (kolom D)']); });
  test('tipe kolom', () => { const t = find([['N', 'Tgl', 'Teks angka', 'Campur', 'Kosong'], [1, d('2026-01-01'), '10', 'a', null], [2, '02/01/2026', '20', 5, null], [3, d('2026-01-03'), '30', 'b', null]])!; expect(t.columns.map((k) => k.type)).toEqual(['number', 'date', 'number', 'text', 'empty']); expect(t.columns[1]!.textDates).toBe(1); expect(t.columns[2]!.textNumbers).toBe(3); });
  test('koreksi user menang', () => { const t = detectTable(source({ Data: [['Judul', 'x'], ['Nama', 'X'], ['A', 1], ['B', 2], ['C', 3]] }), 'Data', { header: 1, last: 3 })!; expect([t.header, t.r2, t.manual]).toEqual([1, 3, true]); });
  test('sheet kosong dan sheet satu sel', () => { expect(find([])).toBeNull(); expect(find([['cuma judul']])!.r2).toBe(0); });
});
