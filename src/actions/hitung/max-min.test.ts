import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './max-min';

test('terbesar dan terkecil', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', -3], ['B', 12], ['C', 7]] }, { kolom: 'Nilai' }, [['Nilai terbesar', 12], ['Nilai terkecil', -3]]); });
test('teks dan sel kosong diabaikan', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', '999'], ['B', 12], ['C', null], ['D', 7]] }, { kolom: 'Nilai' }, [['Nilai terbesar', 12], ['Nilai terkecil', 7]]); });
test('tanpa angka hasilnya 0 seperti Excel', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 'x']] }, { kolom: 'Nilai' }, [['Nilai terbesar', 0], ['Nilai terkecil', 0]]); });
