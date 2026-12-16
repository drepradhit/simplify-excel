import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './discount';

const Data = [['Barang', 'Harga', 'Diskon'], ['A', 1000, 10], ['B', 2000, 0], ['C', 500, null]];
test('diskon sama rata', async () => { await both(a, { Data }, { persen: 25 }, [['Harga setelah diskon'], [750], [1500], [375]]); });
test('diskon dari kolom, 10 dibaca 10%', async () => { const r = await both(a, { Data }, { cara: 'kolom', kolom: 'Diskon' }, [['Harga setelah diskon'], [900], [2000], [500]]); expect(r.issues[0]!.text).toContain('10 berarti 10%'); await both(a, { Data: [['Harga', 'Diskon'], [1000, { v: 0.1, fmt: '0%' }]] }, { cara: 'kolom', harga: 'Harga', kolom: 'Diskon' }, [['Harga setelah diskon'], [900]]); });
test('diskon di atas 100 ditolak', async () => { expect(errors(a, { Data }, { persen: 120 })).toEqual(['Diskon maksimal 100.']); });
