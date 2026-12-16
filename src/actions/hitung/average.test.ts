import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './average';

test('rata-rata kolom', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 80], ['B', 91]] }, { kolom: 'Nilai' }, [['Rata-rata Nilai', 85.5]]); });
test('sel kosong dan teks tidak dihitung sebagai nol', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 80], ['B', null], ['C', 'sakit'], ['D', 100]] }, { kolom: 'Nilai' }, [['Rata-rata Nilai', 90]]); });
test('kolom tanpa angka memberi error yang sama dengan Excel', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 'x'], ['B', 'y']] }, { kolom: 'Nilai' }, [['Rata-rata Nilai', '#DIV/0!']]); });
