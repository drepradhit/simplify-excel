import { expect, test } from 'vitest';
import { both, warns } from '../../../tests/harness';
import a from './phone';

const Data = [['Nama', 'No HP'], ['A', '0812-3456-7890'], ['B', '+62 812 3456 7890'], ['C', 81234567890], ['D', '(0812) 34567890'], ['E', null]];
test('semua jadi 08', async () => { await both(a, { Data }, {}, [['No HP rapi'], ['081234567890'], ['081234567890'], ['081234567890'], ['081234567890'], ['']]); });
test('semua jadi +62 dan 62', async () => { await both(a, { Data: Data.slice(0, 4) }, { awalan: '+62' }, [['No HP rapi'], ['+6281234567890'], ['+6281234567890'], ['+6281234567890']]); await both(a, { Data: Data.slice(0, 2) }, { awalan: '62' }, [['No HP rapi'], ['6281234567890']]); });
test('isi yang bukan nomor diperingatkan', async () => { expect(warns(a, { Data: [['Nama', 'No HP'], ['A', '123']] }, {})[0]).toContain('tidak mirip nomor HP'); });
