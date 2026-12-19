import { RE, anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'count-distinct', category: 'syarat', label: 'Hitung berapa macam nilai yang berbeda', keywords: ['unik', 'unique', 'distinct', 'berapa jenis', 'sumproduct countif'],
  sentence: 'Hitung ada berapa macam isi di {kolom}', fields: { kolom: anyCol('Kolom', RE.group, { area: true }) }, output: 'cell',
  build: (i, c) => { const R = c.R(i.kolom); return { kind: 'cells', items: [{ label: `Macam ${c.name(i.kolom)}`, f: `=SUMPRODUCT((${R}<>"")/COUNTIF(${R},${R}&""))`, v: c.unique(i.kolom).length, pre: true, fmt: '#,##0' }] }; },
  explain: (i, c) => `Menghitung isi ${c.where(i.kolom)} yang berbeda-beda. Yang kembar dihitung sekali.`,
});
