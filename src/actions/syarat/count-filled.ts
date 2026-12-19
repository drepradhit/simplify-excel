import { anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'count-filled', category: 'syarat', label: 'Hitung sel yang terisi atau kosong', keywords: ['counta', 'countblank', 'kosong', 'terisi'],
  sentence: 'Hitung sel yang terisi dan yang kosong di {kolom}', fields: { kolom: anyCol('Kolom', undefined, { area: true }) }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: `${c.name(i.kolom)} terisi`, f: `=COUNTA(${c.R(i.kolom)})`, fmt: '#,##0' }, { label: `${c.name(i.kolom)} kosong`, f: `=COUNTBLANK(${c.R(i.kolom)})`, fmt: '#,##0' }] }),
  explain: (i, c) => `Menghitung berapa sel di ${c.where(i.kolom)} yang ada isinya dan berapa yang kosong.`,
});
