import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './count-filled';

test('terisi dan kosong', async () => { await both(a, { Data: [['Nama', 'HP'], ['A', '08'], ['B', null], ['C', '09']] }, { kolom: 'HP' }, [['HP terisi', 2], ['HP kosong', 1]]); });
test('angka dan teks sama-sama terisi', async () => { await both(a, { Data: [['Nama', 'HP'], ['A', 0], ['B', 'x']] }, { kolom: 'HP' }, [['HP terisi', 2], ['HP kosong', 0]]); });
test('kosong semua', async () => { await both(a, { Data: [['Nama', 'HP'], ['A', null], ['B', null]] }, { kolom: 'HP' }, [['HP terisi', 0], ['HP kosong', 2]]); });
