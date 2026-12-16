import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './remove-blank-rows';

const Data = [['Nama', 'X'], ['A', 1], [null, null], ['B', 2], [null, null], [null, null], [null, null], ['C', null]];
test('baris kosong dibuang walaupun celahnya besar', async () => { await both(a, { Data }, {}, [['Nama', 'X'], ['A', 1], ['B', 2], ['C', '']]); });
test('kosong di kolom tertentu', async () => { await both(a, { Data }, { mode: 'col', kolom: 'X' }, [['Nama', 'X'], ['A', 1], ['B', 2]]); });
test('tidak ada yang kosong', async () => { await both(a, { Data: [['Nama', 'X'], ['A', 1]] }, {}, [['Nama', 'X'], ['A', 1]]); });
