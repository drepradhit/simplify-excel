import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './count-if';

const Data = [['Nama', 'Nilai', 'Ket'], ['A', 80, 'x'], ['B', 75, null], ['C', 60, 'y'], ['D', null, '']];
test('angka minimal dan tidak sama dengan', async () => { await both(a, { Data }, { syarat: [{ c: 'Nilai', op: '>=', v: '75' }] }, [['Jumlah baris', 2]]); await both(a, { Data }, { syarat: [{ c: 'Nama', op: '<>', v: 'A' }] }, [['Jumlah baris', 3]]); });
test('kosong dan terisi', async () => { await both(a, { Data }, { syarat: [{ c: 'Ket', op: 'empty' }] }, [['Jumlah baris', 2]]); await both(a, { Data }, { syarat: [{ c: 'Ket', op: 'filled' }] }, [['Jumlah baris', 2]]); await both(a, { Data }, { syarat: [{ c: 'Nilai', op: 'filled' }] }, [['Jumlah baris', 3]]); });
test('tidak ada yang cocok', async () => { await both(a, { Data }, { syarat: [{ c: 'Nilai', op: '>', v: '100' }] }, [['Jumlah baris', 0]]); });
