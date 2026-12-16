import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './all-matches';

const Data = [['Nama', 'Kota'], ['A', 'Bandung'], ['B', 'Cimahi'], ['C', 'bandung'], [null, 'Bandung']];
test('semua baris yang cocok', async () => { await both(a, { Data: Data.slice(0, 4) }, { kolom: 'Kota', x: 'Bandung' }, [['Nama', 'Kota'], ['A', 'Bandung'], ['C', 'bandung']]); });
test('sel kosong tetap kosong', async () => { await both(a, { Data }, { kolom: 'Kota', x: 'bandung' }, [['Nama', 'Kota'], ['A', 'Bandung'], ['C', 'bandung'], ['', 'Bandung']]); });
test('tidak ada yang cocok', async () => { expect((await run(a, { Data }, { kolom: 'Kota', x: 'Solo' })).out).toEqual([['Nama', 'Kota']]); });
