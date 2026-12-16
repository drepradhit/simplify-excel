import { numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'correlation', category: 'statistik', label: 'Hubungan dua kolom (korelasi)', keywords: ['correl', 'pearson', 'korelasi', 'hubungan'],
  sentence: 'Hitung hubungan {a} dan {b}', fields: { a: numCol('Kolom pertama'), b: numCol('Kolom kedua') }, output: 'cell',
  build: (i, c) => ({ kind: 'cells', items: [{ label: 'Korelasi', f: `=CORREL(${c.R(i.a)},${c.R(i.b)})`, fmt: '0.00', bold: true }, { label: 'Artinya', f: '=IFERROR(IF(ABS({0})>=0.7,"Kuat",IF(ABS({0})>=0.4,"Sedang",IF(ABS({0})>=0.2,"Lemah","Hampir tidak ada")))&IF(ABS({0})<0.2,"",IF({0}>0,", searah",", berlawanan arah")),"Tidak bisa dihitung")' }] }),
  explain: (i, c) => `Angkanya antara -1 dan 1. Mendekati 1 berarti ${c.name(i.a)} dan ${c.name(i.b)} naik bersama, mendekati -1 berarti berlawanan. Korelasi belum tentu sebab akibat.`,
});
