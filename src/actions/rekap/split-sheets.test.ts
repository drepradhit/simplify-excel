import { expect, test } from 'vitest';
import { errors, run } from '../../../tests/harness';
import a from './split-sheets';

const Data = [['Cabang', 'Total'], ['Bdg', 1], ['Jkt', 2], ['bdg', 3], [null, 4]];
test('satu sheet tiap kelompok', async () => { const r = await run(a, { Data }, {}); expect(r.sheets).toEqual({ Bdg: [['Cabang', 'Total'], ['Bdg', 1], ['bdg', 3]], Jkt: [['Cabang', 'Total'], ['Jkt', 2]] }); expect(r.issues[0]!.text).toContain('1 baris tanpa Cabang'); });
test('nama yang dilarang Excel dirapikan, bentrok diberi nomor', async () => { const r = await run(a, { Data: [['Cabang', 'Total'], ['A/B', 1], ['A:B', 2], ['Data', 3], ['x'.repeat(40), 4]] }, {}); expect(Object.keys(r.sheets)).toEqual(['A B', 'A B 2', 'Data 2', 'x'.repeat(28)]); });
test('terlalu banyak kelompok ditolak', async () => { expect(errors(a, { Data: [['Cabang', 'Total'], ...Array.from({ length: 101 }, (_, k) => [`c${k}`, k])] }, {})[0]).toContain('Batasnya 100 sheet'); });
