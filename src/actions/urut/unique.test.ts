import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './unique';

test('menurut urutan kemunculan', async () => { await both(a, { Data: [['Nama', 'Kota'], ['A', 'Jkt'], ['B', 'Bdg'], ['C', 'jkt']] }, {}, [['Kota'], ['Jkt'], ['Bdg']]); });
test('sel kosong dilewati', async () => { await both(a, { Data: [['Nama', 'Kota'], ['A', null], ['B', 'Bdg'], ['C', 'Bdg']] }, {}, [['Kota'], ['Bdg']]); });
test('angka', async () => { await both(a, { Data: [['Nama', 'Kelas'], ['A', 10], ['B', 11], ['C', 10]] }, {}, [['Kelas'], [10], [11]]); });
