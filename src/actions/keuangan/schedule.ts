import { action } from '../types';
import type { OutCell } from '../types';

export default action({
  id: 'schedule', category: 'keuangan', label: 'Tabel angsuran pinjaman', keywords: ['amortisasi', 'ppmt', 'ipmt', 'sisa pokok', 'jadwal cicilan', 'kpr'],
  sentence: 'Buat tabel angsuran pinjaman {pokok} dengan bunga {bunga} per tahun selama {bulan} bulan', output: 'sheet',
  fields: { pokok: { kind: 'num', label: 'Pinjaman', min: 0 }, bunga: { kind: 'num', label: 'Bunga per tahun', min: 0, suffix: '%' }, bulan: { kind: 'num', label: 'Jumlah bulan', min: 1, max: 600, int: true } },
  build: (i) => {
    const fmt = '#,##0', rows: OutCell[][] = [[{ v: 'Pinjaman', bold: true }, { v: i.pokok, fmt }], [{ v: 'Bunga per tahun', bold: true }, { v: i.bunga / 100, fmt: '0.00%' }], [{ v: 'Jumlah bulan', bold: true }, { v: i.bulan, fmt: '0' }], [], ['Bulan ke', 'Cicilan', 'Pokok', 'Bunga', 'Sisa pinjaman'].map((v) => ({ v, bold: true }))];
    for (let k = 1; k <= i.bulan; k++) { const r = k + 5; rows.push([{ v: k }, { f: `=C${r}+D${r}`, fmt }, { f: `=-PPMT($B$2/12,A${r},$B$3,$B$1)`, fmt }, { f: `=-IPMT($B$2/12,A${r},$B$3,$B$1)`, fmt }, { f: k === 1 ? `=$B$1-C${r}` : `=E${r - 1}-C${r}`, fmt: '#,##0;-#,##0;0' }]); }
    return { kind: 'sheet', sheets: [{ name: 'Tabel angsuran', rows, widths: [130, 110, 110, 110, 120] }] };
  },
  explain: () => 'Cicilannya tetap, tapi porsi pokok makin besar dan bunga makin kecil. Ubah tiga angka di atas tabel, isinya ikut berubah.',
});
