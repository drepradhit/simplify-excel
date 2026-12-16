import { isBlank } from '../../detect/values';
import { action } from '../types';
import type { OutCell } from '../types';

export default action({
  id: 'unpivot', category: 'rekap', label: 'Ubah tabel melebar jadi memanjang', keywords: ['unpivot', 'melt', 'lebar ke panjang', 'kolom bulan jadi baris'],
  sentence: 'Pertahankan {tetap}, lalu ubah {lebar} jadi baris', output: 'sheet', values: true,
  fields: { tetap: { kind: 'cols', label: 'Kolom yang tetap' }, lebar: { kind: 'cols', label: 'Kolom yang diubah jadi baris', min: 2 } },
  validate: (i, c) => { const both = (i.lebar as number[]).filter((k) => i.tetap.includes(k)); return both.length ? [{ level: 'error', field: 'lebar', text: `${both.map((k) => c.name(k)).join(', ')} dipilih di dua tempat.` }] : c.n * i.lebar.length > 1048575 ? [{ level: 'error', field: 'lebar', text: 'Hasilnya melebihi batas baris Excel.' }] : []; },
  build: (i, c) => ({ kind: 'sheet', sheets: [{ name: `${c.t.sheet} memanjang`, rows: [[...(i.tetap as number[]).map((k) => c.header(k)), { v: 'Keterangan', bold: true }, { v: 'Nilai', bold: true }], ...c.rows.flatMap((r) => (i.lebar as number[]).filter((k) => !isBlank(c.val(r, k))).map((k): OutCell[] => [...(i.tetap as number[]).map((x) => c.copy(r, x)), { ...c.copy(c.t.header, k), xf: undefined, v: c.col(k).name || c.name(k) }, c.copy(r, k)]))] }] }),
  explain: (i) => `Tiap baris diulang untuk ${i.lebar.length} kolom yang dipilih: nama kolomnya masuk "Keterangan", isinya masuk "Nilai". Sel kosong dilewati.`,
});
