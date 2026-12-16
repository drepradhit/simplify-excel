import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './mode';

test('angka tersering', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 5], ['B', 7], ['C', 7], ['D', 5], ['E', 7]] }, { kolom: 'Nilai' }, [['Nilai paling sering', 7]]); });
test('teks dan kosong diabaikan', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 5], ['B', '7'], ['C', '7'], ['D', null], ['E', 5]] }, { kolom: 'Nilai' }, [['Nilai paling sering', 5]]); });
test('tidak ada yang berulang', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 5], ['B', 7]] }, { kolom: 'Nilai' }, [['Nilai paling sering', 'Tidak ada yang berulang']]); });
