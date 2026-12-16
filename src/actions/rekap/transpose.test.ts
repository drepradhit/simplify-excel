import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './transpose';

test('baris jadi kolom', async () => { await both(a, { Data: [['Nama', 'A', 'B'], ['Uts', 1, 2], ['Uas', 3, 4]] }, {}, [['Nama', 'Uts', 'Uas'], ['A', 1, 3], ['B', 2, 4]]); });
test('sel kosong tetap kosong', async () => { await both(a, { Data: [['Nama', 'A'], ['x', null], ['y', 5]] }, {}, [['Nama', 'x', 'y'], ['A', '', 5]]); });
test('tabel terlalu panjang ditolak', async () => { expect(errors(a, { Data: [['N', 'A'], ...Array.from({ length: 2001 }, (_, k) => ['a', k])] }, {})).toHaveLength(1); });
