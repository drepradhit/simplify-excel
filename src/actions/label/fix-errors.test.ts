import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './fix-errors';

const Data = [['Nama', 'Hasil'], ['A', 5], ['B', { f: '=1/0', v: '#DIV/0!' }], ['C', { f: '=NA()', v: '#N/A' }], ['D', null]];
test('error dikosongkan', async () => { await both(a, { Data }, { kolom: 'Hasil' }, [['Hasil tanpa error'], [5], [''], [''], ['']]); });
test('error diganti teks', async () => { await both(a, { Data }, { kolom: 'Hasil', teks: 'cek' }, [['Hasil tanpa error'], [5], ['cek'], ['cek'], ['']]); });
test('tanpa error, user diberi tahu', async () => { const r = await both(a, { Data: [['Nama', 'Hasil'], ['A', 5]] }, { kolom: 'Hasil' }, [['Hasil tanpa error'], [5]]); expect(r.issues[0]!.text).toContain('Tidak ada error'); });
