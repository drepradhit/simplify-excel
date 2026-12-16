import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './mark-duplicates';

test('yang kembar ditandai semua', async () => { const r = await both(a, { Data: [['Kode', 'X'], ['A1', 1], ['a1', 2], ['B2', 3]] }, {}, [['Cek duplikat Kode'], ['Duplikat'], ['Duplikat'], ['']]); expect(r.summary).toBe('2 baris duplikat.'); });
test('NIK 16 digit yang cuma beda di ujung bukan duplikat', async () => { await both(a, { Data: [['NIK', 'X'], ['3273010101900001', 1], ['3273010101900002', 2], ['3273010101900001', 3]] }, { kolom: 'NIK' }, [['Cek duplikat NIK'], ['Duplikat'], [''], ['Duplikat']]); });
test('sel kosong tidak dianggap kembar', async () => { await both(a, { Data: [['Kode', 'X'], [null, 1], [null, 2], ['A', 3]] }, { kolom: 'Kode' }, [['Cek duplikat Kode'], [''], [''], ['']]); });
