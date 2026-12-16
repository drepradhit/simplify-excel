import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './case';

const Data = [['Nama', 'X'], ['budi SANTOSO', 1], ["nur'aini al-faruq", 2], [null, 3]];
test('huruf besar tiap kata mengikuti cara Excel', async () => { await both(a, { Data }, {}, [['Nama (huruf)'], ['Budi Santoso'], ["Nur'Aini Al-Faruq"], ['']]); });
test('besar semua dan kecil semua', async () => { await both(a, { Data }, { gaya: 'UPPER' }, [['Nama (huruf)'], ['BUDI SANTOSO'], ["NUR'AINI AL-FARUQ"], ['']]); await both(a, { Data }, { gaya: 'LOWER' }, [['Nama (huruf)'], ['budi santoso'], ["nur'aini al-faruq"], ['']]); });
test('angka di kolom teks tidak rusak saat ditimpa', async () => { expect((await run(a, { Data: [['Nama', 'X'], ['a1', 1], [2026, 2]] }, { kolom: 'Nama' }, { dest: { type: 'over' } })).out).toEqual([['A1'], [2026]]); });
