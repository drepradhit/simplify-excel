import { pct } from '../ctx';
import { RE, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'discount', category: 'persen', label: 'Harga setelah diskon', keywords: ['diskon', 'potongan', 'discount', 'promo'],
  sentence: (i) => `Kurangi {harga} dengan diskon ${i.cara === 'kolom' ? 'dari {cara} {kolom}' : '{cara} {persen}'}`, output: 'column',
  fields: { harga: numCol('Kolom harga', RE.price), cara: { kind: 'choice', label: 'Sumber diskon', options: [['sama', 'sama rata'], ['kolom', 'kolom']] }, persen: { kind: 'num', label: 'Diskon', value: 10, min: 0, max: 100, suffix: '%', when: (i) => i.cara === 'sama' }, kolom: numCol('Kolom diskon', /diskon|discount|potongan/i, { when: (i) => i.cara === 'kolom' }) },
  validate: (i, c) => (i.cara === 'kolom' && i.kolom !== null && c.rows.some((r) => c.num(r, i.kolom) > 1) ? [{ level: 'warn', field: 'kolom', text: `Diskon di kolom ${c.name(i.kolom)} ditulis lebih dari 1, jadi dianggap angka persen (10 berarti 10%).` }] : []),
  build: (i, c) => { const big = i.cara === 'kolom' && c.rows.some((r) => c.num(r, i.kolom) > 1); return { kind: 'column', columns: [{ title: `${c.name(i.harga)} setelah diskon`, fmt: c.col(i.harga).fmt, f: (r) => `=${c.at(r, i.harga)}*(1-${i.cara === 'kolom' ? c.at(r, i.kolom) + (big ? '/100' : '') : pct(i.persen)})` }] }; },
  explain: (i, c) => `${c.name(i.harga)} dikurangi diskon ${i.cara === 'kolom' ? `di kolom ${c.name(i.kolom)}` : `${i.persen}%`}.`,
});
