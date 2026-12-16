import { UserError } from '../ctx';
import { RE, dateCol, numCol, totalOf } from '../shared';
import { fromSerial, toSerial } from '../../detect/values';
import { action } from '../types';
import type { Ctx } from '../ctx';
import type { OutCell } from '../types';

/** Semua bulan dari yang paling awal sampai paling akhir, termasuk bulan tanpa data. */
const months = (c: Ctx, col: number) => { const v = c.rows.map((r) => c.val(r, col)).filter((x): x is number => typeof x === 'number'); if (!v.length) return []; const a = fromSerial(v.reduce((x, y) => Math.min(x, y))), b = fromSerial(v.reduce((x, y) => Math.max(x, y))); return Array.from({ length: (b.y - a.y) * 12 + b.m - a.m + 1 }, (_, k) => toSerial(a.y + Math.floor((a.m - 1 + k) / 12), ((a.m - 1 + k) % 12) + 1, 1)); };
export default action({
  id: 'monthly', category: 'rekap', label: 'Rekap per bulan', keywords: ['bulanan', 'per bulan', 'sumifs bulan', 'laporan bulanan', 'eomonth'],
  sentence: 'Jumlahkan {nilai} per bulan menurut {tanggal}', fields: { nilai: numCol('Kolom yang dijumlahkan', RE.total), tanggal: dateCol('Kolom tanggal') }, output: 'sheet',
  validate: (i, c) => (i.tanggal !== null && months(c, i.tanggal).length > 600 ? [{ level: 'error', field: 'tanggal', text: 'Rentang tanggalnya lebih dari 50 tahun. Cek dulu isi kolomnya.' }] : []),
  build: (i, c) => {
    const M = months(c, i.tanggal), n = M.length, fmt = c.col(i.nilai).fmt, D = c.X(i.tanggal); if (!n) throw new UserError(`Belum ada tanggal di kolom ${c.name(i.tanggal)}.`);
    const range = (r: number) => `${D},">="&$A${r},${D},"<"&EDATE($A${r},1)`;
    return { kind: 'sheet', sheets: [{ name: 'Rekap per bulan', rows: [['Bulan', `${totalOf(c.name(i.nilai))}`, 'Jumlah data'].map((v) => ({ v, bold: true })), ...M.map((m, j): OutCell[] => [{ v: m, fmt: 'mmmm yyyy' }, { f: `=SUMIFS(${c.X(i.nilai)},${range(j + 2)})`, fmt }, { f: `=COUNTIFS(${range(j + 2)})`, fmt: '#,##0' }]), [{ v: 'Total', bold: true }, { f: `=SUM(B2:B${n + 1})`, fmt, bold: true }, { f: `=SUM(C2:C${n + 1})`, fmt: '#,##0', bold: true }]], widths: [130] }] };
  },
  explain: (i, c) => `Menjumlahkan ${c.name(i.nilai)} dari tanggal 1 sampai akhir tiap bulan. Bulan tanpa data tetap ditulis dengan nilai 0.`,
});
