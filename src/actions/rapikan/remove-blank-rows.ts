import { anyCol, blankRow, rowsSheet } from '../shared';
import { isBlank } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'remove-blank-rows', category: 'rapikan', label: 'Hapus baris kosong', keywords: ['blank', 'baris kosong', 'bersihkan'],
  sentence: 'Salin tabel tanpa baris yang {mode}', output: 'sheet', values: true,
  fields: { mode: { kind: 'choice', label: 'Baris yang dibuang', options: [['all', 'kosong semua'], ['col', 'kosong di kolom tertentu']] }, kolom: anyCol('Kolom', undefined, { when: (i) => i.mode === 'col' }) },
  build: (i, c) => {
    // Deteksi tabel berhenti di celah besar, padahal celah itulah yang mau dibuang
    const used = Object.keys(c.src.data(c.t.sheet)?.cellData ?? {}).map(Number), end = c.t.manual || c.t.totals ? c.t.r2 : Math.max(c.t.r2, ...used.slice(-1));
    const all = Array.from({ length: end - c.t.r1 + 1 }, (_, j) => c.t.r1 + j);
    return { kind: 'sheet', sheets: [rowsSheet(c, `${c.t.sheet} tanpa kosong`, all.filter((r) => !blankRow(c, r) && (i.mode === 'all' || !isBlank(c.val(r, i.kolom)))))] };
  },
  explain: (i, c) => (i.mode === 'all' ? 'Baris yang semua kolomnya kosong tidak ikut disalin ke sheet baru.' : `Baris yang ${c.name(i.kolom)}-nya kosong tidak ikut disalin ke sheet baru.`),
});
