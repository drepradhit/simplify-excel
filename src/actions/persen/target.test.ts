import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './target';

test('capaian', async () => { await both(a, { Data: [['Sales', 'Target', 'Realisasi'], ['A', 100, 80], ['B', 50, 75]] }, {}, [['Capaian'], [0.8], [1.5]]); });
test('realisasi kosong berarti nol', async () => { await both(a, { Data: [['Sales', 'Target', 'Realisasi'], ['A', 100, null], ['B', 50, 50]] }, {}, [['Capaian'], [0], [1]]); });
test('target kosong dikosongkan', async () => { await both(a, { Data: [['Sales', 'Target', 'Realisasi'], ['A', 0, 80], ['B', null, 50], ['C', 1, 1]] }, {}, [['Capaian'], [''], [''], [1]]); });
