import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './replace-code';

const pasangan = [{ from: 'L', to: 'Laki-laki' }, { from: 'P', to: 'Perempuan' }];
test('kode diganti, yang tidak dikenal dibiarkan', async () => { const r = await both(a, { Data: [['Nama', 'Kode'], ['A', 'L'], ['B', 'p'], ['C', 'X'], ['D', null]] }, { kolom: 'Kode', pasangan }, [['Keterangan Kode'], ['Laki-laki'], ['Perempuan'], ['X'], ['']]); expect(r.issues[0]!.text).toContain('1 kode belum punya keterangan'); });
test('kode angka', async () => { await both(a, { Data: [['Nama', 'Kode'], ['A', 1], ['B', 2]] }, { kolom: 'Kode', pasangan: [{ from: '1', to: 'Aktif' }, { from: '2', to: 'Nonaktif' }] }, [['Keterangan Kode'], ['Aktif'], ['Nonaktif']]); });
test('semua kode tidak dikenal', async () => { await both(a, { Data: [['Nama', 'Kode'], ['A', 'Q']] }, { kolom: 'Kode', pasangan }, [['Keterangan Kode'], ['Q']]); });
