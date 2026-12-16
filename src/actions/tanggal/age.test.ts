import { expect, test } from 'vitest';
import { both, d } from '../../../tests/harness';
import a from './age';

const ago = (y: number, m = 0) => { const n = new Date(), x = new Date(Date.UTC(n.getFullYear() - y, n.getMonth() - m, 1)); return d(x.toISOString().slice(0, 10)); };
test('umur dalam tahun', async () => { await both(a, { Data: [['Nama', 'Tgl lahir'], ['A', ago(30)], ['B', ago(5, 1)]] }, {}, [['Umur (tahun)'], [30], [5]]); });
test('tahun dan bulan, sel kosong dilewati', async () => { await both(a, { Data: [['Nama', 'Tgl masuk'], ['A', ago(2, 3)], ['B', null]] }, { bentuk: 'YM' }, [['Lama'], ['2 tahun 3 bulan'], ['']]); await both(a, { Data: [['Nama', 'Tgl masuk'], ['A', ago(1, 2)]] }, { bentuk: 'M' }, [['Lama (bulan)'], [14]]); });
test('tanggal yang belum lewat dikosongkan', async () => { const r = await both(a, { Data: [['Nama', 'Tgl lahir'], ['A', d('2199-01-01')]] }, {}, [['Umur (tahun)'], ['']]); expect(r.issues[0]!.text).toContain('belum lewat'); });
