import { expect, test } from 'vitest';
import { both, warns } from '../../../tests/harness';
import a from './replace-text';

test('mengganti semua kemunculan', async () => { await both(a, { Data: [['Alamat', 'X'], ['Jl. A, Jl. B', 1], ['Gg. C', 2], [null, 3]] }, { kolom: 'Alamat', cari: 'Jl.', ganti: 'Jalan' }, [['Alamat (diganti)'], ['Jalan A, Jalan B'], ['Gg. C'], ['']]); });
test('diganti kosong berarti dihapus, termasuk tanda kutip', async () => { await both(a, { Data: [['Ukuran', 'X'], ['10"', 1]] }, { kolom: 'Ukuran', cari: '"', ganti: '' }, [['Ukuran (diganti)'], ['10']]); });
test('kata tidak ada', async () => { expect(warns(a, { Data: [['Alamat', 'X'], ['JL. A', 1]] }, { kolom: 'Alamat', cari: 'Jl.' })[0]).toContain('Besar kecil hurufnya harus sama'); });
