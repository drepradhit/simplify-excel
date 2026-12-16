import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'target', category: 'persen', label: 'Capaian target', keywords: ['target', 'realisasi', 'achievement', 'pencapaian'],
  sentence: 'Bandingkan {realisasi} dengan {target}', fields: { realisasi: numCol('Realisasi', /realisasi|aktual|actual|hasil|capai/i), target: numCol('Target', /target/i) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Capaian', fmt: '0.0%', f: (r) => `=IF(${c.at(r, i.target)}=0,"",${c.at(r, i.realisasi)}/${c.at(r, i.target)})` }] }),
  explain: (i, c) => `${c.name(i.realisasi)} dibagi ${c.name(i.target)}. 100% berarti targetnya pas tercapai.`,
});
