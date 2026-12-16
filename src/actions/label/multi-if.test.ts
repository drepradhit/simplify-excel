import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './multi-if';

const Data = [['Nilai', 'Hadir'], [80, 90], [80, 50], [60, 95], [null, 90]];
const syarat = [{ c: 'Nilai', op: '>=', v: '75' }, { c: 'Hadir', op: '>=', v: '80' }];
test('semua syarat terpenuhi', async () => { await both(a, { Data }, { syarat }, [['Keterangan'], ['Ya'], ['Tidak'], ['Tidak'], ['Tidak']]); });
test('salah satu syarat cukup', async () => { await both(a, { Data }, { mode: 'OR', syarat, ya: 'Ikut', tidak: '' }, [['Keterangan'], ['Ikut'], ['Ikut'], ['Ikut'], ['Ikut']]); });
test('syarat kosong dan mengandung kata', async () => { await both(a, { Data: [['Nama', 'HP'], ['Siti A', null], ['Siti B', '08'], ['Budi', null]] }, { syarat: [{ c: 'HP', op: 'empty' }, { c: 'Nama', op: 'contains', v: 'siti' }] }, [['Keterangan'], ['Ya'], ['Tidak'], ['Tidak']]); });
