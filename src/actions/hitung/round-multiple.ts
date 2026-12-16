import { numText } from '../ctx';
import { RE, ifBlank, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'round-multiple', category: 'hitung', label: 'Bulatkan ke kelipatan (500, 1.000)', keywords: ['mround', 'ceiling', 'floor', 'kelipatan', 'pembulatan harga'],
  sentence: 'Bulatkan {kolom} {cara} ke kelipatan {n}', output: 'column',
  fields: { kolom: numCol('Kolom angka', RE.price), cara: { kind: 'choice', label: 'Arah', options: [['MROUND', 'terdekat'], ['CEILING', 'ke atas'], ['FLOOR', 'ke bawah']] }, n: { kind: 'num', label: 'Kelipatan', value: 500, min: 0.0001 } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} (kelipatan ${i.n})`, fmt: c.col(i.kolom).fmt ?? '#,##0', f: (r) => { const x = c.at(r, i.kolom); return ifBlank(x, i.cara === 'MROUND' ? `MROUND(${x},SIGN(${x})*${numText(i.n)})` : `${i.cara}(${x},${numText(i.n)})`); } }] }),
  explain: (i, c) => `Membulatkan ${c.name(i.kolom)} ke kelipatan ${i.n}${i.cara === 'MROUND' ? ' terdekat' : i.cara === 'CEILING' ? ' di atasnya' : ' di bawahnya'}.`,
});
