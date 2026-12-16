import { expect, test } from 'vitest';
import { both, warns } from '../../../tests/harness';
import a from './mask';

const Data = [['HP', 'X'], ['081234567890', 1], ['08', 2], [null, 3]];
test('sisakan di depan', async () => { await both(a, { Data }, {}, [['HP disensor'], ['0812********'], ['08'], ['']]); });
test('sisakan di belakang', async () => { await both(a, { Data }, { sisi: 'RIGHT', n: 3 }, [['HP disensor'], ['*********890'], ['08'], ['']]); });
test('user diingatkan kolom aslinya masih ada', async () => { expect(warns(a, { Data }, {})[0]).toContain('Kolom aslinya tetap ada'); });
