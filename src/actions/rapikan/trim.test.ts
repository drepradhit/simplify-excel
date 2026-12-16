import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './trim';

const Data = [['Nama', 'X'], ['  Budi   Santoso ', 1], ['Ani Wati ', 2], [null, 3]];
test('spasi biasa dan spasi dari web', async () => { await both(a, { Data }, { kolom: 'Nama' }, [['Nama rapi'], ['Budi Santoso'], ['Ani Wati'], ['']]); });
test('menimpa kolom asal hanya kalau diminta', async () => { const r = await run(a, { Data }, { kolom: 'Nama' }, { dest: { type: 'over' } }); expect(r.out).toEqual([['Budi Santoso'], ['Ani Wati'], ['']]); expect(r.plan.values).toBe(true); expect(r.plan.marks[0]!.c1).toBe(0); });
test('teks yang sudah rapi tidak berubah', async () => { await both(a, { Data: [['Nama', 'X'], ['Budi', 1]] }, { kolom: 'Nama' }, [['Nama rapi'], ['Budi']]); });
