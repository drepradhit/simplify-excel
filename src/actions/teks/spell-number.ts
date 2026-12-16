import { RE, numCol } from '../shared';
import { action } from '../types';
import { terbilang } from '../terbilang';

export default action({
  id: 'spell-number', category: 'teks', label: 'Terbilang (angka jadi kalimat)', keywords: ['terbilang', 'kuitansi', 'spell number', 'angka ke huruf'],
  sentence: 'Tulis {kolom} dalam kata-kata dengan akhiran {akhiran}', output: 'column', values: true,
  fields: { kolom: numCol('Kolom angka', RE.total), akhiran: { kind: 'text', label: 'Akhiran', value: 'rupiah', space: true } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: 'Terbilang', width: 280, v: (r) => { const v = c.val(r, i.kolom); if (typeof v !== 'number') return ''; const t = terbilang(v); return t === null ? 'Angka terlalu besar' : `${t} ${i.akhiran}`.trim(); } }] }),
  explain: (i, c) => `Excel tidak punya fungsi terbilang, jadi hasilnya ditulis sebagai teks biasa. Kalau ${c.name(i.kolom)} berubah, jalankan lagi aksi ini.`,
});
