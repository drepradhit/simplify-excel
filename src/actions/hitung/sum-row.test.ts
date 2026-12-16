import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './sum-row';

const Data = [['Nama', 'UTS', 'UAS', 'Catatan', 'Tugas'], ['A', 80, 90, 'ok', 10], ['B', null, '70', '', 5]];
test('kolom bersebelahan memakai satu rentang', async () => { const r = await both(a, { Data }, { kolom: ['UTS', 'UAS'] }, [['Jumlah'], [170], [0]]); expect(r.plan.formulas[0]).toBe('=SUM(B2:C2)'); });
test('kolom terpisah, angka berupa teks dilewati dan diperingatkan', async () => { const r = await both(a, { Data }, { kolom: ['UTS', 'Tugas', 'UAS'] }, [['Jumlah'], [180], [5]]); expect(r.issues.some((x) => x.text.includes('UAS tersimpan sebagai teks'))).toBe(true); });
test('error di satu kolom ikut muncul', async () => { await both(a, { Data: [['X', 'Y'], [1, { f: '=1/0', v: '#DIV/0!' }], [2, 3], [4, 5]] }, { kolom: ['X', 'Y'] }, [['Jumlah'], ['#DIV/0!'], [5], [9]]); });
