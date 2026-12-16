import { expect, test } from 'vitest';
import { both } from '../../../tests/harness';
import a from './spell-number';

test('angka umum', async () => { await both(a, { Data: [['No', 'Total'], ['a', 1250000], ['b', 1011], ['c', 100], ['d', 0]] }, {}, [['Terbilang'], ['satu juta dua ratus lima puluh ribu rupiah'], ['seribu sebelas rupiah'], ['seratus rupiah'], ['nol rupiah']]); });
test('ribu, juta, miliar, desimal, minus', async () => { await both(a, { Data: [['No', 'Total'], ['a', 21001000], ['b', 1000000000], ['c', 12.05], ['d', -17], ['e', 111111]] }, { akhiran: '' }, [['Terbilang'], ['dua puluh satu juta seribu'], ['satu miliar'], ['dua belas koma nol lima'], ['minus tujuh belas'], ['seratus sebelas ribu seratus sebelas']]); });
test('kosong, teks, dan terlalu besar', async () => { const r = await both(a, { Data: [['No', 'Total'], ['a', null], ['b', 'x'], ['c', 1e16], ['d', 1], ['e', 2]] }, {}, [['Terbilang'], [''], [''], ['Angka terlalu besar'], ['satu rupiah'], ['dua rupiah']]); expect(r.plan.formulas).toEqual([]); expect(r.plan.values).toBe(true); });
