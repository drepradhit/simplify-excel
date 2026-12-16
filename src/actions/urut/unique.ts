import { RE, anyCol, rowsSheet, spillSheet } from '../shared';
import { action } from '../types';

export default action({
  id: 'unique', category: 'urut', label: 'Daftar nilai unik', keywords: ['unique', 'daftar unik', 'tanpa kembar', 'distinct'],
  sentence: 'Buat daftar isi {kolom} tanpa yang kembar', fields: { kolom: anyCol('Kolom', RE.group) }, output: 'sheet', values: (_, c) => !c.modern,
  build: (i, c) => { const u = c.unique(i.kolom), name = `Daftar ${c.name(i.kolom)}`, X = c.X(i.kolom), K = [c.col(i.kolom)]; return { kind: 'sheet', sheets: [c.modern ? spillSheet(c, name, `=UNIQUE(${c.col(i.kolom).filled < c.n ? `FILTER(${X},${X}<>"")` : X})`, u.length, K) : rowsSheet(c, name, u.map((x) => x.r), [i.kolom])] }; },
  explain: (i, c) => `Tiap isi ${c.name(i.kolom)} ditulis sekali, menurut urutan kemunculannya.`,
});
