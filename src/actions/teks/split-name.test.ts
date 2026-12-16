import { test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './split-name';

test('kata pertama dan sisanya', async () => { await both(a, { Data: [['Nama', 'X'], ['Budi Santoso', 1], ['Siti Nur Aini', 2]] }, {}, [['Nama depan', 'Nama belakang'], ['Budi', 'Santoso'], ['Siti', 'Nur Aini']]); });
test('nama satu kata dan spasi berlebih', async () => { await both(a, { Data: [['Nama', 'X'], ['Sukarno', 1], ['  Ani   Wati ', 2]] }, {}, [['Nama depan', 'Nama belakang'], ['Sukarno', ''], ['Ani', 'Wati']]); });
test('sel kosong', async () => { await both(a, { Data: [['Nama', 'X'], [null, 1], ['A B', 2]] }, { nama: 'Nama' }, [['Nama depan', 'Nama belakang'], ['', ''], ['A', 'B']]); });
