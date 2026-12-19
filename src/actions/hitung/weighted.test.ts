import { expect, test } from 'vitest';
import { both, errors, run, setup, warns } from '../../../tests/harness';
import a from './weighted';

const Data = [['Nama', 'Tugas', 'UTS', 'UAS'], ['A', 60, 50, 55], ['B', 67, 61, 68], ['C', null, null, null], ['D', 80, null, 90]];
const bobot = [{ c: 1, w: 30 }, { c: 2, w: 30 }, { c: 3, w: 40 }];
test('bobot dikali, dijumlahkan, dibulatkan; siswa tanpa nilai dikosongkan', async () => {
  const r = await both(a, { Data }, { bobot }, [['Nilai akhir'], [55], [65.6], [''], [60]]);
  expect(r.plan.formulas[0]).toBe('=IF(COUNT(B2:D2)=0,"",ROUND(B2*30%+C2*30%+D2*40%,2))');
  expect(r.issues.map((x) => x.text)).toEqual(['1 baris belum punya UTS, jadi dihitung 0.']);
});
test('tanpa contoh di file, kolom nilai dikenali dan bobotnya dibagi rata', () => { expect(setup(a, { Data }, {}).input.bobot).toEqual([{ c: 1, w: 34 }, { c: 2, w: 33 }, { c: 3, w: 33 }]); });
test.each(['=ROUND(B2*0.3+C2*0.3+D2*0.4,1)', '=ROUND($B2*30%+C2*30%+D2*40%,2)', '=30%*B2 + 0.3*C2 + 40%*D2'])('bobot dibaca dari rumus %s', (f) => { expect(setup(a, { Data: [[...Data[0]!, 'Nilai akhir'], [...Data[1]!, { f, v: 55 }]] }, {}).input.bobot).toEqual(bobot); });
test('jumlah bobot harus 100', () => { expect(errors(a, { Data }, { bobot: [{ c: 1, w: 30 }, { c: 2, w: 60.5 }] })).toEqual(['Jumlah bobotnya 90,5%. Harus pas 100%.']); expect(errors(a, { Data }, { bobot: [{ c: 1, w: 50 }, { c: 1, w: 50 }] })).toEqual(['Ada kolom yang dipilih dua kali.']); expect(errors(a, { Data }, { bobot: [{ c: 1, w: 33.3 }, { c: 2, w: 33.3 }, { c: 3, w: 33.4 }] })).toEqual([]); });
test('teks di kolom nilai dihitung 0, bukan error', async () => {
  const T = [Data[0]!, ['A', 80, 'izin', 90], ['B', 80, 70, 90]], i = { bobot };
  const r = await run(a, { Data: T }, i); expect(r.out).toEqual([['Nilai akhir'], [60], [81]]); expect(warns(a, { Data: T }, i)).toContain('1 sel di kolom UTS bukan angka, jadi dihitung 0.');
});
test('angka polos yang tersimpan sebagai teks tetap dihitung', async () => {
  const r = await both(a, { Data: [Data[0]!, ['A', 88, '94', 62], ['B', '67', '61', '68'], ['C', 1, 2, 3]] }, { bobot }, [['Nilai akhir'], [79.4], [65.6], [2.1]]); expect(r.issues).toEqual([]);
});
test('bisa mengisi kolom berjudul yang masih kosong, dan menolak kolom yang sudah terisi', async () => {
  const rows = [[...Data[0]!, 'Nilai akhir', 'Catatan'], ['A', 60, 50, 55, null, 'x'], ['B', 67, 61, 68, null, 'y']];
  const r = await run(a, { Data: rows }, { bobot }, { dest: { type: 'col', c: 4 } }); expect(r.out).toEqual([[55], [65.6]]); expect(r.plan.where).toBe('kolom Nilai akhir yang tadinya kosong');
  expect(r.plan.patches.some((p) => p.type === 'setCell' && p.r === 0)).toBe(false);
  await expect(run(a, { Data: rows }, { bobot }, { dest: { type: 'col', c: 5 } })).rejects.toThrow('Kolom Catatan sudah ada isinya');
});
