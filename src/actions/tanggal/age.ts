import { RE, dateCol, serialISO } from '../shared';
import { action } from '../types';

export default action({
  id: 'age', category: 'tanggal', label: 'Hitung umur atau masa kerja', keywords: ['umur', 'usia', 'masa kerja', 'lama kerja', 'datedif', 'lahir'],
  sentence: 'Hitung berapa {bentuk} sejak {tanggal}', output: 'column',
  fields: { bentuk: { kind: 'choice', label: 'Bentuk hasil', options: [['Y', 'tahun'], ['M', 'bulan'], ['YM', 'tahun dan bulan']] }, tanggal: dateCol('Kolom tanggal', RE.born) },
  validate: (i, c) => { const now = serialISO(c.today.toISOString().slice(0, 10)); const n = i.tanggal === null ? 0 : c.rows.filter((r) => c.num(r, i.tanggal) > now).length; return n ? [{ level: 'warn', field: 'tanggal', text: `${n.toLocaleString('id-ID')} tanggal di kolom ${c.name(i.tanggal)} belum lewat, jadi hasilnya dikosongkan.` }] : []; },
  build: (i, c) => ({ kind: 'column', columns: [{ title: i.bentuk === 'YM' ? 'Lama' : i.bentuk === 'Y' ? 'Umur (tahun)' : 'Lama (bulan)', fmt: i.bentuk === 'YM' ? undefined : '0', width: i.bentuk === 'YM' ? 130 : undefined, f: (r) => { const x = c.at(r, i.tanggal), d = (u: string) => `DATEDIF(${x},TODAY(),"${u}")`; return `=IF(OR(${x}="",${x}>TODAY()),"",${i.bentuk === 'YM' ? `${d('Y')}&" tahun "&${d('YM')}&" bulan"` : d(i.bentuk)})`; } }] }),
  explain: (i, c) => `Menghitung jarak dari ${c.name(i.tanggal)} ke hari ini. Hasilnya bertambah sendiri tiap file dibuka.`,
});
