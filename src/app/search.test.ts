import { expect, test } from 'vitest';
import { ACTIONS } from '../actions';
import { search } from './search';

test('semua aksi terdaftar dan id-nya unik', () => { expect(ACTIONS).toHaveLength(110); expect(new Set(ACTIONS.map((a) => a.id)).size).toBe(110); });
test.each([['nilai akhir', 'weighted'], ['gaji bersih', 'plus-minus'], ['umur', 'age'], ['diskon', 'discount'], ['vlookup', 'lookup'], ['vlokup', 'lookup'], ['total per cabang', 'sum-by-group'], ['hapus dobel', 'dedupe'], ['duplikat', 'dedupe'], ['terbilang', 'spell-number'], ['gabung kolom', 'join'], ['pivot', 'cross'], ['ppn', 'add-tax'], ['cicilan', 'payment'], ['rangking', 'rank'], ['jumlahkn', 'sum'], ['gimana cara hitung umur', 'age'], ['#N/A', 'fix-errors']])('%s menemukan %s', (q, id) => { expect(search(ACTIONS, q).slice(0, 4).map((a) => a.id)).toContain(id); });
test('kata yang tidak ada hubungannya tidak menemukan apa-apa', () => { expect(search(ACTIONS, 'xqzwv')).toEqual([]); expect(search(ACTIONS, '  ')).toEqual([]); });
