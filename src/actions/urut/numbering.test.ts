import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './numbering';

test('mulai dari 1', async () => { const r = await both(a, { Data: [['Nama'], ['A'], ['B']] }, {}, [['No'], [1], [2]]); expect(r.plan.formulas[0]).toBe('=ROW()-1'); });
test('header di baris ketiga, mulai dari 101', async () => { await both(a, { Data: [['Judul'], [], ['Nama', 'X'], ['A', 1], ['B', 2]] }, { mulai: 101 }, [['No'], [101], [102]]); });
test('angka pecahan ditolak', async () => { expect(errors(a, { Data: [['Nama'], ['A']] }, { mulai: 1.5 })).toHaveLength(1); });
