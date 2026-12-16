import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './levels';

test('tingkatan bawaan, tepat di batas', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', 85], ['B', 84], ['C', 65], ['D', 0]] }, {}, [['Predikat'], ['A'], ['B'], ['C'], ['D']]); });
test('kosong dan teks tidak diberi predikat, batas desimal', async () => { await both(a, { Data: [['Nama', 'Nilai'], ['A', null], ['B', 'izin'], ['C', 3.5], ['D', 2]] }, { tingkat: [{ min: '3,5', label: 'Baik' }, { min: '', label: 'Cukup' }] }, [['Predikat'], [''], [''], ['Baik'], ['Cukup']]); });
test('batas tidak urut ditolak', async () => { expect(errors(a, { Data: [['Nama', 'Nilai'], ['A', 85]] }, { tingkat: [{ min: '60', label: 'C' }, { min: '80', label: 'A' }, { min: '', label: 'D' }] })).toHaveLength(1); });
