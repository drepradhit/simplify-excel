import { RE, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'margin', category: 'persen', label: 'Margin dan markup', keywords: ['margin', 'markup', 'untung', 'laba', 'profit'],
  sentence: 'Hitung margin dan markup dari {modal} dan {jual}', fields: { modal: numCol('Harga modal', RE.cost), jual: numCol('Harga jual', RE.sell) }, output: 'column',
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Margin', fmt: '0.0%', f: (r) => { const m = c.at(r, i.modal), j = c.at(r, i.jual); return `=IF(${j}=0,"",(${j}-${m})/${j})`; } }, { title: 'Markup', fmt: '0.0%', f: (r) => { const m = c.at(r, i.modal), j = c.at(r, i.jual); return `=IF(${m}=0,"",(${j}-${m})/${m})`; } }] }),
  explain: () => 'Margin adalah untung dibagi harga jual. Markup adalah untung dibagi modal.',
});
