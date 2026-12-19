import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './plus-minus';

const Data = [['Nama', 'Gapok', 'Tunjangan', 'BPJS', 'Catatan', 'Kasbon'], ['A', 4000, 500, 100, 'x', 50], ['B', 4000, null, 100, '', null]];
test('gaji bersih, sel kosong dianggap 0', async () => { const r = await both(a, { Data }, { tambah: ['Gapok', 'Tunjangan'], kurang: ['BPJS', 'Kasbon'] }, [['Hasil akhir'], [4350], [3900]]); expect(r.plan.formulas[0]).toBe('=SUM(B2:C2)-SUM(D2,F2)'); });
test('kolom yang sama tidak boleh ditambah sekaligus dikurangi', () => { expect(errors(a, { Data }, { tambah: ['Gapok', 'BPJS'], kurang: ['BPJS'] })).toEqual(['BPJS dipilih di dua tempat.']); });
