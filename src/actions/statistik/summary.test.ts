import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './summary';

test('delapan ringkasan', async () => { const r = await both(a, { Data: [['N', 'Nilai'], ['a', 1], ['b', 2], ['c', 3], ['d', 4]] }, {}, [['Jumlah data', 4], ['Rata-rata', 2.5], ['Nilai tengah', 2.5], ['Simpangan baku', 1.290994449], ['Terkecil', 1], ['Kuartil 1', 1.75], ['Kuartil 3', 3.25], ['Terbesar', 4]]); expect(r.plan.where).toBe('sel E1:E8'); });
test('teks dan kosong dilewati, satu data tidak punya simpangan baku', async () => { await both(a, { Data: [['N', 'Nilai'], ['a', 5], ['b', 'x'], ['c', null]] }, { kolom: 'Nilai' }, [['Jumlah data', 1], ['Rata-rata', 5], ['Nilai tengah', 5], ['Simpangan baku', ''], ['Terkecil', 5], ['Kuartil 1', 5], ['Kuartil 3', 5], ['Terbesar', 5]]); });
test('tanpa angka', async () => { expect((await run(a, { Data: [['N', 'Nilai'], ['a', 'x']] }, { kolom: 'Nilai' })).out.slice(0, 3)).toEqual([['Jumlah data', 0], ['Rata-rata', '#DIV/0!'], ['Nilai tengah', '#NUM!']]); });
