import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './merge-sheets';

const Jan = [['Nama', 'Total'], ['A', 1], ['B', 2]], Feb = [['Total', 'Nama', 'Ket'], [3, 'C', 'x']];
test('kolom dicocokkan dari nama, bukan posisi', async () => { const r = await both(a, { Jan, Feb }, {}, [['Nama', 'Total', 'Ket', 'Asal sheet'], ['A', 1, '', 'Jan'], ['B', 2, '', 'Jan'], ['C', 3, 'x', 'Feb']]); expect(r.issues[0]!.text).toContain('sebagian kosong: ket'); });
test('sheet kosong dilewati, baris total tidak ikut', async () => { const r = await both(a, { Jan: [...Jan, ['Total', 3]], Feb, Kosong: [] }, {}, [['Nama', 'Total', 'Ket', 'Asal sheet'], ['A', 1, '', 'Jan'], ['B', 2, '', 'Jan'], ['C', 3, 'x', 'Feb']]); expect(r.issues.map((x) => x.text).join()).toContain('Kosong tidak punya tabel'); });
test('kurang dari dua sheet belum bisa dijalankan', async () => { await expect(run(a, { Jan }, {})).rejects.toThrow('isian yang belum lengkap'); });
