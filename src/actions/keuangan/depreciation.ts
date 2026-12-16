import { action } from '../types';
import type { OutCell } from '../types';

const NAMES: Record<string, string> = { SLN: 'garis lurus', DB: 'saldo menurun', DDB: 'saldo menurun ganda', SYD: 'jumlah angka tahun' };
export default action({
  id: 'depreciation', category: 'keuangan', label: 'Penyusutan aset', keywords: ['sln', 'db', 'ddb', 'syd', 'depresiasi', 'nilai buku', 'umur aset'],
  sentence: 'Susutkan aset seharga {harga} dengan nilai sisa {sisa} selama {tahun} tahun, metode {metode}', output: 'sheet',
  fields: { harga: { kind: 'num', label: 'Harga beli', min: 0 }, sisa: { kind: 'num', label: 'Nilai sisa', value: 0, min: 0 }, tahun: { kind: 'num', label: 'Umur aset', min: 1, max: 100, int: true }, metode: { kind: 'choice', label: 'Metode', options: Object.entries(NAMES) as [string, string][] } },
  validate: (i) => [...(i.sisa > i.harga ? [{ level: 'error' as const, field: 'sisa', text: 'Nilai sisa lebih besar dari harga belinya.' }] : []), ...(i.metode === 'DB' && i.sisa === 0 ? [{ level: 'error' as const, field: 'sisa', text: 'Metode saldo menurun butuh nilai sisa di atas 0.' }] : [])],
  build: (i) => {
    const fmt = '#,##0', rows: OutCell[][] = [[{ v: 'Harga beli', bold: true }, { v: i.harga, fmt }], [{ v: 'Nilai sisa', bold: true }, { v: i.sisa, fmt }], [{ v: 'Umur (tahun)', bold: true }, { v: i.tahun, fmt: '0' }], [], ['Tahun ke', 'Penyusutan', 'Nilai buku'].map((v) => ({ v, bold: true }))];
    for (let k = 1; k <= i.tahun; k++) { const r = k + 5; rows.push([{ v: k }, { f: i.metode === 'SLN' ? '=SLN($B$1,$B$2,$B$3)' : `=${i.metode}($B$1,$B$2,$B$3,A${r})`, fmt }, { f: k === 1 ? `=$B$1-B${r}` : `=C${r - 1}-B${r}`, fmt: '#,##0;-#,##0;0' }]); }
    return { kind: 'sheet', sheets: [{ name: 'Penyusutan', rows, widths: [130, 110, 110] }] };
  },
  explain: (i) => `Penyusutan per tahun dengan metode ${NAMES[i.metode]}. Nilai buku adalah harga beli dikurangi semua penyusutan sampai tahun itu.`,
});
