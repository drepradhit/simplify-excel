import { expect, test } from 'vitest';
import { both, errors } from '../../../tests/harness';
import a from './take';

const Data = [['Kode', 'X'], ['BDG-001', 1], [12345, 2], ['A', 3], [null, 4]];
test('dari kiri dan kanan', async () => { await both(a, { Data }, {}, [['Potongan Kode'], ['BDG'], ['123'], ['A'], ['']]); await both(a, { Data }, { sisi: 'RIGHT', n: 2 }, [['Potongan Kode'], ['01'], ['45'], ['A'], ['']]); });
test('dari tengah', async () => { await both(a, { Data }, { sisi: 'MID', mulai: 5, n: 3 }, [['Potongan Kode'], ['001'], ['5'], [''], ['']]); });
test('jumlah nol ditolak', async () => { expect(errors(a, { Data }, { n: 0 })).toHaveLength(1); });
