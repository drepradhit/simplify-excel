import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './rank';

const Data = [['Nama', 'Nilai'], ['A', 80], ['B', 90], ['C', 80], ['D', 70], ['E', null]];
test('nilai sama dapat peringkat sama, berikutnya dilompati', async () => { await both(a, { Data }, {}, [['Peringkat'], [2], [1], [2], [4], ['']]); });
test('nomor 1 untuk yang terkecil', async () => { await both(a, { Data }, { arah: '1' }, [['Peringkat'], [2], [4], [2], [1], ['']]); });
test('teks tidak diberi peringkat', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 'izin'], ['B', 5], ['C', 6]] }, { kolom: 'Nilai' }, [['Peringkat'], [''], [2], [1]]); });
