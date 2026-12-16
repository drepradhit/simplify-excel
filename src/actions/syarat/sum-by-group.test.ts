import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './sum-by-group';

const Data = [['Cabang', 'Barang', 'Total'], ['Bandung', 'A', 10], ['Cimahi', 'B', 5], ['bandung', 'A', 7], [null, 'C', 100]];
test('total tiap kelompok, besar kecil huruf disamakan', async () => { const r = await both(a, { Data }, {}, [['Cabang', 'Total Total'], ['Bandung', 17], ['Cimahi', 5], ['Total', 22]]); expect(r.issues[0]!.text).toContain('1 baris tanpa Cabang'); });
test('header tidak di baris pertama, ada baris total di bawah', async () => { const r = await both(a, { Data: [['Laporan Penjualan'], [], ['Cabang', 'Barang', 'Total'], ['X', 'a', 1], ['Y', 'b', 2], ['X', 'c', 3], ['Total', null, { f: '=SUM(C4:C6)', v: 6 }]] }, {}, [['Cabang', 'Total Total'], ['X', 4], ['Y', 2], ['Total', 6]]); expect(r.table.header).toBe(2); expect(r.table.totals).toBe(1); });
test('beda spasi diperingatkan, angka berupa teks tidak dijumlah', async () => { const r = await both(a, { Data: [['Cabang', 'Total'], ['X', 1], ['X ', 2], ['Y', '9']] }, { nilai: 'Total' }, [['Cabang', 'Total Total'], ['X', 1], ['X ', 2], ['Y', 0], ['Total', 3]]); expect(r.issues.map((x) => x.text).join()).toContain('beda spasi'); });
