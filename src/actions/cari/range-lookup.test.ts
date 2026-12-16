import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './range-lookup';

const Tarif = [['Mulai', 'Grade'], [0, 'D'], [65, 'C'], [75, 'B'], [85, 'A']];
const i = { nilai: 'Nilai', batas: 'Mulai', hasil: 'Grade' };
test('mengambil rentang yang sesuai, termasuk tepat di batas', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 85], ['B', 84.9], ['C', 10]], Tarif }, i, [['Grade'], ['A'], ['B'], ['D']]); });
test('kosong dilewati, di bawah batas diberi tahu', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', null], ['B', -1], ['C', 70]], Tarif }, i, [['Grade'], [''], ['Di bawah batas terendah'], ['C']]); });
test('batas tidak urut ditolak', async () => { expect(errors(a, { Data: [['Nama', 'Nilai'], ['A', 1]], Tarif: [['Mulai', 'Grade'], [75, 'B'], [0, 'D']] }, i)[0]).toContain('urut dari kecil ke besar'); });
