import { RE, numCol, once } from '../shared';
import { a1 } from '../../xlsx/ref';
import { action } from '../types';

export default action({
  id: 'running-total', category: 'hitung', label: 'Total berjalan (kumulatif)', keywords: ['kumulatif', 'saldo', 'cumulative', 'running total', 'akumulasi'],
  sentence: 'Hitung total berjalan dari {kolom}', fields: { kolom: numCol('Kolom angka', RE.total) }, output: 'column',
  build: (i, c) => {
    const sums = once(c, `run${i.kolom}`, () => { let s = 0; return c.rows.map((r) => (s += c.num(r, i.kolom))); });
    return { kind: 'column', columns: [{ title: `${c.name(i.kolom)} berjalan`, fmt: c.col(i.kolom).fmt, heavy: true, v: (r) => sums[r - c.t.r1]!, f: (r) => `=SUM(${a1(c.t.r1, i.kolom, 'r')}:${c.at(r, i.kolom)})` }] };
  },
  explain: (i, c) => `Tiap baris berisi jumlah ${c.name(i.kolom)} dari baris pertama sampai baris itu.`,
});
