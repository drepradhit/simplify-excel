import { dateCol, numCol } from '../shared';
import { a1 } from '../../xlsx/ref';
import { action } from '../types';

export default action({
  id: 'feasibility', category: 'keuangan', label: 'Kelayakan investasi', keywords: ['npv', 'irr', 'xirr', 'arus kas', 'roi', 'investasi'],
  sentence: 'Nilai kelayakan dari {arus} dengan bunga acuan {bunga} per periode, tanggalnya di {tanggal}', output: 'cell',
  fields: { arus: numCol('Kolom arus kas', /arus|kas|cash/i), bunga: { kind: 'num', label: 'Bunga acuan', value: 10, min: -99, suffix: '%' }, tanggal: dateCol('Kolom tanggal', undefined, { optional: true }) },
  validate: (i, c) => { if (i.arus === null) return []; const v = c.rows.map((r) => c.num(r, i.arus)); return [...(v.some((x) => x < 0) && v.some((x) => x > 0) ? [] : [{ level: 'error' as const, field: 'arus', text: 'Arus kas harus punya angka minus (modal) dan angka plus (pemasukan).' }]), ...(c.n < 2 ? [{ level: 'error' as const, field: 'arus', text: 'Butuh minimal dua periode.' }] : [])]; },
  build: (i, c) => {
    const first = c.at(c.t.r1, i.arus), rest = `${a1(c.t.r1 + 1, i.arus, '$')}:${a1(c.t.r2, i.arus, '$')}`, D = i.tanggal !== null && i.tanggal !== undefined;
    return { kind: 'cells', items: [{ label: 'Bunga acuan', v: i.bunga / 100, fmt: '0.00%' }, { label: 'Nilai sekarang bersih (NPV)', f: `=${first}+NPV({0},${rest})`, fmt: '#,##0', bold: true }, { label: 'Tingkat hasil per periode (IRR)', f: `=IFERROR(IRR(${c.R(i.arus)}),"Tidak ada hasil")`, fmt: '0.00%' }, ...(D ? [{ label: 'Tingkat hasil per tahun (XIRR)', f: `=IFERROR(XIRR(${c.R(i.arus)},${c.R(i.tanggal)}),"Tidak ada hasil")`, fmt: '0.00%' }] : []), { label: 'Kesimpulan', f: '=IF({1}>=0,"Layak","Tidak layak")' }] };
  },
  explain: (i, c) => `Baris pertama ${c.name(i.arus)} dianggap modal awal, baris berikutnya arus kas tiap periode. Layak kalau nilai sekarang bersihnya tidak minus.`,
});
