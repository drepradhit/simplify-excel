import { expect, test } from 'vitest';
import { both, warns } from '../../../tests/harness';
import a from './split';

test('dipotong jadi beberapa kolom', async () => { await both(a, { Data: [['Alamat', 'X'], ['Dago, Bandung, 40135', 1]] }, { kolom: 'Alamat', n: 3 }, [['Alamat 1', 'Alamat 2', 'Alamat 3'], ['Dago', 'Bandung', '40135']]); });
test('bagian kurang atau lebih', async () => { const r = await both(a, { Data: [['Alamat', 'X'], ['Dago', 1], ['a,b,c', 2], [null, 3]] }, { kolom: 'Alamat' }, [['Alamat 1', 'Alamat 2'], ['Dago', ''], ['a', 'b'], ['', '']]); expect(r.issues[0]!.text).toContain('punya 3 bagian'); });
test('tanda tidak ada di data', async () => { expect(warns(a, { Data: [['Alamat', 'X'], ['a b', 1]] }, { kolom: 'Alamat', tanda: ';' })[0]).toContain('tidak ada di kolom'); });
