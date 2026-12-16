import { expect, test } from 'vitest';
import { both, run } from '../../../tests/harness';
import a from './max-by-group';

const Data = [['Kota', 'Nilai'], ['Bdg', -5], ['Jkt', 3], ['Bdg', -2], ['Jkt', 'x']];
test('terbesar tiap kelompok, nilai minus tidak kalah oleh nol', async () => { await both(a, { Data }, {}, [['Kota', 'Nilai terbesar'], ['Bdg', -2], ['Jkt', 3]]); });
test('terkecil, sel kosong diabaikan', async () => { await both(a, { Data: [...Data, ['Jkt', null]] }, { arah: 'MIN' }, [['Kota', 'Nilai terkecil'], ['Bdg', -5], ['Jkt', 3]]); });
test('kelompok tanpa angka di Excel lama dikosongkan', async () => { expect((await run(a, { Data: [['Kota', 'Nilai'], ['Bdg', 5], ['Bdg', 6], ['Jkt', 'x']] }, {})).out).toEqual([['Kota', 'Nilai terbesar'], ['Bdg', 6], ['Jkt', '']]); });
