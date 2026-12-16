import { pct } from '../ctx';
import { RE, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'remove-tax', category: 'persen', label: 'Pisahkan pajak dari harga total', keywords: ['dpp', 'ppn', 'harga sebelum pajak', 'termasuk pajak'],
  sentence: 'Pisahkan pajak {tarif} dari {total}', fields: { tarif: { kind: 'num', label: 'Tarif pajak', min: 0, max: 100, suffix: '%' }, total: numCol('Harga termasuk pajak', RE.total) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Harga sebelum pajak', fmt: c.col(i.total).fmt, f: (r) => `=${c.at(r, i.total)}/(1+${pct(i.tarif)})` }, { title: 'Pajak', fmt: c.col(i.total).fmt, f: (r) => `=${c.at(r, i.total)}-${c.at(r, i.total)}/(1+${pct(i.tarif)})` }] }),
  explain: (i, c) => `${c.name(i.total)} dibagi 1 + ${i.tarif}% untuk mendapat harga sebelum pajak. Selisihnya adalah pajak.`,
});
