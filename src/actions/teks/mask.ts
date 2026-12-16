import { RE, anyCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'mask', category: 'teks', label: 'Sensor sebagian teks', keywords: ['sensor', 'sembunyikan', 'bintang', 'rept', 'privasi', 'nik'],
  sentence: 'Sensor {kolom}, sisakan {n} huruf {sisi}', output: 'column',
  fields: { kolom: anyCol('Kolom', RE.phone), n: { kind: 'num', label: 'Huruf yang disisakan', value: 4, min: 0, int: true }, sisi: { kind: 'choice', label: 'Sisi', options: [['LEFT', 'di depan'], ['RIGHT', 'di belakang']] } },
  build: (i, c) => ({ kind: 'column', columns: [{ title: `${c.name(i.kolom)} disensor`, f: (r) => { const x = c.at(r, i.kolom), s = `REPT("*",MAX(0,LEN(${x})-${i.n}))`; return i.sisi === 'LEFT' ? `=LEFT(${x},${i.n})&${s}` : `=${s}&RIGHT(${x},${i.n})`; } }] }),
  validate: () => [{ level: 'warn', text: 'Kolom aslinya tetap ada di file. Hapus dulu sebelum file dibagikan, setelah hasil sensornya disalin sebagai nilai.' }],
  explain: (i, c) => `Mengganti huruf ${c.name(i.kolom)} dengan bintang, kecuali ${i.n} huruf ${i.sisi === 'LEFT' ? 'pertama' : 'terakhir'}.`,
});
