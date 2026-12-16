import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './auto-code';

const Data = [['Nama'], ['A'], ['B'], ['C']];
test('nomor berurutan', async () => { await both(a, { Data }, {}, [['Kode'], ['INV-0001'], ['INV-0002'], ['INV-0003']]); });
test('mulai dari angka lain, header tidak di baris pertama', async () => { await both(a, { Data: [['Laporan'], [], ['Nama', 'X'], ['A', 1], ['B', 2]] }, { awalan: 'PO/', digit: 3, mulai: 98 }, [['Kode'], ['PO/098'], ['PO/099']]); });
test('tanpa awalan, digit meluap', async () => { await both(a, { Data: Data.slice(0, 3) }, { awalan: '', digit: 1, mulai: 9 }, [['Kode'], ['9'], ['10']]); });
