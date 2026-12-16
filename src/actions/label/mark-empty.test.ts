import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './mark-empty';

test('menandai yang kosong', async () => { const r = await both(a, { Data: [['Nama', 'HP'], ['A', '08'], ['B', null]] }, { kolom: 'HP' }, [['Cek HP'], [''], ['Belum diisi']]); expect(r.summary).toBe('1 baris masih kosong.'); });
test('isi yang cuma spasi dianggap kosong', async () => { await both(a, { Data: [['Nama', 'HP'], ['A', '   '], ['B', 0]] }, { kolom: 'HP' }, [['Cek HP'], ['Belum diisi'], ['']]); });
test('semuanya terisi', async () => { expect((await both(a, { Data: [['Nama', 'HP'], ['A', 'x']] }, { kolom: 'HP' }, [['Cek HP'], ['']])).summary).toBe('0 baris masih kosong.'); });
