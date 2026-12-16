import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './if';

const Data = [['Nama', 'Nilai'], ['A', 80], ['B', 75], ['C', 74.9], ['D', null]];
test('lulus kalau minimal 75', async () => { await both(a, { Data }, { nilai: '75' }, [['Keterangan'], ['Lulus'], ['Lulus'], ['Tidak lulus'], ['']]); });
test('teks tidak dianggap lebih besar dari angka', async () => { await both(a, { Data: [...Data, ['E', 'sakit']] }, { nilai: '75' }, [['Keterangan'], ['Lulus'], ['Lulus'], ['Tidak lulus'], [''], ['Tidak lulus']]); });
test('syarat teks dan tanda kutip di label', async () => { await both(a, { Data: [['Status'], ['Lunas'], ['belum lunas'], ['x']] }, { kolom: 'Status', op: 'contains', nilai: 'lunas', ya: 'kata "lunas"', tidak: '' }, [['Keterangan'], ['kata "lunas"'], ['kata "lunas"'], ['']]); });
