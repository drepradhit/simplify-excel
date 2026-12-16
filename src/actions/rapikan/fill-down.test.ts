import { expect, test } from 'vitest';
import { both, d, run } from '../../../tests/harness';
import a from './fill-down';

const Data = [['Kota', 'X'], ['Bdg', 1], [null, 2], [null, 3], ['Jkt', 4], [null, 5]];
test('mengisi dari baris di atasnya', async () => { await both(a, { Data }, { kolom: 'Kota' }, [['Kota terisi'], ['Bdg'], ['Bdg'], ['Bdg'], ['Jkt'], ['Jkt']]); });
test('baris pertama kosong tidak mengambil header', async () => { await both(a, { Data: [['Kota', 'X'], [null, 1], ['Bdg', 2], [null, 3]] }, { kolom: 'Kota' }, [['Kota terisi'], [''], ['Bdg'], ['Bdg']]); });
test('menimpa kolom asal, tanggal tetap angka', async () => { expect((await run(a, { Data: [['Tgl', 'X'], [d('2026-01-01'), 1], [null, 2]] }, { kolom: 'Tgl' }, { dest: { type: 'over' } })).out).toEqual([[46023], [46023]]); });
