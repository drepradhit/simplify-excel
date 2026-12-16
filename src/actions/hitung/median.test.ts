import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './median';

test('jumlah data ganjil', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 1], ['B', 100], ['C', 3]] }, { kolom: 'Nilai' }, [['Nilai tengah Nilai', 3]]); });
test('jumlah data genap dengan sel kosong', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 1], ['B', 4], ['C', null], ['D', 2], ['E', 3]] }, { kolom: 'Nilai' }, [['Nilai tengah Nilai', 2.5]]); });
test('tanpa angka', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 'x']] }, { kolom: 'Nilai' }, [['Nilai tengah Nilai', '#NUM!']]); });
