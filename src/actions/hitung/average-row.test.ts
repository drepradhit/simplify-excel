import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './average-row';

const Data = [['Nama', 'UTS', 'UAS', 'Catatan', 'Tugas'], ['A', 80, 90, 'ok', 10], ['B', 70, null, '', 5], ['C', null, null, 'pindah', null]];
test('sel kosong tidak ikut dibagi, baris tanpa angka dikosongkan', async () => { const r = await both(a, { Data }, { kolom: ['UTS', 'UAS'] }, [['Rata-rata'], [85], [70], ['']]); expect(r.plan.formulas[0]).toBe('=IF(COUNT(B2:C2)=0,"",AVERAGE(B2:C2))'); });
test('kolom terpisah', async () => { await both(a, { Data }, { kolom: ['UTS', 'Tugas'] }, [['Rata-rata'], [45], [37.5], ['']]); });
