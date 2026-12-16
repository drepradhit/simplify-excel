import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './outliers';

test('yang terlalu besar dan terlalu kecil', async () => { const r = await both(a, { Data: [['N', 'Nilai'], ...[10, 11, 12, 11, 10, 100, -50].map((v) => ['x', v])] }, {}, [['Cek Nilai'], [''], [''], [''], [''], [''], ['Terlalu besar'], ['Terlalu kecil']]); expect(r.summary).toBe('2 baris menyimpang.'); });
test('kosong dan teks dilewati', async () => { await both(a, { Data: [['N', 'Nilai'], ['a', 1], ['b', null], ['c', 'x'], ['d', 2]] }, { kolom: 'Nilai' }, [['Cek Nilai'], [''], [''], [''], ['']]); });
test('tidak ada yang menyimpang', async () => { expect((await run(a, { Data: [['N', 'Nilai'], ['a', 1], ['b', 2]] }, {})).summary).toBe('Tidak ada yang menyimpang.'); });
