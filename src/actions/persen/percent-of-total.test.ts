import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './percent-of-total';

test('porsi tiap baris', async () => { await both(a, { Data: [['Nama', 'Total'], ['A', 30], ['B', 70]] }, {}, [['% Total'], [0.3], [0.7]]); });
test('sel kosong jadi nol persen', async () => { await both(a, { Data: [['Nama', 'Total'], ['A', 30], ['B', null], ['C', 30]] }, {}, [['% Total'], [0.5], [0], [0.5]]); });
test('total nol memberi error pembagian', async () => { await both(a, { Data: [['Nama', 'Total'], ['A', 0], ['B', 0]] }, {}, [['% Total'], ['#DIV/0!'], ['#DIV/0!']]); });
