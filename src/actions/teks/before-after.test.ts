import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './before-after';

const Data = [['Email', 'X'], ['budi@mail.com', 1], ['tanpa tanda', 2], [null, 3], ['a@b@c', 4]];
test('sebelum tanda pertama', async () => { await both(a, { Data }, { kolom: 'Email', tanda: '@' }, [['Email sebelum @'], ['budi'], [''], [''], ['a']]); });
test('sesudah tanda pertama', async () => { await both(a, { Data }, { kolom: 'Email', tanda: '@', sisi: 'after' }, [['Email sesudah @'], ['mail.com'], [''], [''], ['b@c']]); });
test('tanda lebih dari satu huruf', async () => { await both(a, { Data: [['K', 'X'], ['A - B', 1]] }, { kolom: 'K', tanda: ' - ', sisi: 'after' }, [['K sesudah  - '], ['B']]); });
