import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './round-multiple';

const Data = [['Barang', 'Harga'], ['A', 12340], ['B', 750], ['C', null]];
test('ke kelipatan terdekat, atas, dan bawah', async () => { await both(a, { Data }, {}, [['Harga (kelipatan 500)'], [12500], [1000], ['']]); await both(a, { Data }, { cara: 'CEILING', n: 1000 }, [['Harga (kelipatan 1000)'], [13000], [1000], ['']]); await both(a, { Data }, { cara: 'FLOOR', n: 1000 }, [['Harga (kelipatan 1000)'], [12000], [0], ['']]); });
test('angka minus', async () => { await both(a, { Data: [['Barang', 'Harga'], ['A', -740], ['B', 1]] }, {}, [['Harga (kelipatan 500)'], [-500], [0]]); });
test('kelipatan nol ditolak', async () => { expect(errors(a, { Data }, { n: 0 })).toHaveLength(1); });
