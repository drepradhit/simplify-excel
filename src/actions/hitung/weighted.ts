import { parseNumber } from '../../detect/values';
import type { Ctx } from '../ctx';
import { numText } from '../ctx';
import { hasWords, RE, span } from '../shared';
import { action, type Issue, type Weight } from '../types';
import { colName } from '../../xlsx/ref';

const round = (n: number) => +n.toFixed(6);
export const weightSum = (w: Weight[]) => round(w.reduce((n, x) => n + (x.w ?? 0), 0));
/** Bobot dibagi rata dalam angka bulat, sisanya ke kolom-kolom pertama. */
export const evenly = (cols: (number | null)[]): Weight[] => cols.map((c, j) => ({ c, w: Math.floor(100 / cols.length) + (j < 100 % cols.length ? 1 : 0) }));
export const scoreColumns = (c: Ctx) => c.table.columns.filter((k) => k.type === 'number' && RE.score.test(k.name) && !RE.final.test(k.name));

/** Bobot yang sudah dipakai di kolom lain tabel ini, misalnya =ROUND(C2*0.3+D2*30%+E2*0.4,1). */
export function usedWeights(c: Ctx): { from: string; weights: Weight[] } | null {
  for (const k of c.table.columns) {
    const f = c.cell(c.t.r1, k.c)?.f; if (!f) continue;
    const weights = c.table.columns.flatMap((x): Weight[] => {
      const ref = `\\$?${colName(x.c)}\\$?${c.t.r1 + 1}`, num = '(\\d*\\.?\\d+)(%?)', m = new RegExp(`(?<![A-Z$:])${ref}\\*${num}(?![\\d.])|(?<![\\d.A-Z$])${num}\\*${ref}(?!\\d)`, 'i').exec(f.replace(/\s/g, ''));
      return m ? [{ c: x.c, w: round(+(m[1] ?? m[3])! * (m[2] || m[4] ? 1 : 100)) }] : [];
    });
    if (weights.length > 1 && weightSum(weights) === 100) return { from: k.label, weights };
  }
  return null;
}

export default action({
  id: 'weighted', category: 'hitung', label: 'Nilai akhir dengan bobot', keywords: ['nilai akhir', 'bobot', 'rapor', 'raport', 'tugas uts uas', 'persentase nilai', 'rata rata tertimbang', 'weighted average', 'sumproduct'],
  sentence: 'Di tiap baris, gabungkan nilai dengan bobot {bobot}',
  fields: {
    bobot: { kind: 'weights', label: 'Nilai dan bobotnya', value: (c) => { const s = scoreColumns(c); return usedWeights(c)?.weights ?? evenly(s.length > 1 ? s.map((k) => k.c) : [null, null]); } },
    desimal: { kind: 'num', label: 'Angka di belakang koma', value: 2, min: 0, max: 6, int: true },
  },
  output: 'column',
  validate: (i, c) => {
    const W = i.bobot as Weight[], sum = weightSum(W), out: Issue[] = [], cols = W.map((x) => x.c);
    if (sum !== 100) out.push({ level: 'error', field: 'bobot', text: `Jumlah bobotnya ${numText(sum).replace('.', ',')}%. Harus pas 100%.` });
    if (new Set(cols).size < cols.length) out.push({ level: 'error', field: 'bobot', text: 'Ada kolom yang dipilih dua kali.' });
    for (const x of cols) {
      const k = c.col(x!), some = c.rows.filter((r) => cols.some((y) => c.val(r, y!) !== null)), words = some.filter((r) => { const v = c.val(r, k.c); return typeof v === 'string' && v.trim() !== '' && (parseNumber(v, 'id') ?? parseNumber(v, 'en')) === null; }).length, empty = some.filter((r) => c.val(r, k.c) === null).length;
      if (words) out.push({ level: 'warn', field: 'bobot', text: `${words.toLocaleString('id-ID')} sel di kolom ${k.label} bukan angka, jadi dihitung 0.` });
      if (empty) out.push({ level: 'warn', field: 'bobot', text: `${empty.toLocaleString('id-ID')} baris belum punya ${k.label}, jadi dihitung 0.` });
    }
    return out;
  },
  // N() membuat teks bernilai 0. Tanpa itu satu sel berisi "izin" membuat hasil barisnya #VALUE!
  build: (i, c) => { const W = i.bobot as Weight[], words = new Set(W.filter((x) => hasWords(c, x.c!)).map((x) => x.c)), count = W.some((x) => c.col(x.c!).textNumbers && !words.has(x.c)) ? 'COUNTA' : 'COUNT'; return { kind: 'column', columns: [{ title: 'Nilai akhir', fmt: i.desimal ? `0.${'0'.repeat(i.desimal)}` : '0', f: (r) => `=IF(${count}(${span(c, r, W.map((x) => x.c!))})=0,"",ROUND(${W.map((x) => `${words.has(x.c) ? `N(${c.at(r, x.c!)})` : c.at(r, x.c!)}*${numText(x.w!)}%`).join('+')},${i.desimal}))` }] }; },
  explain: (i, c) => `Tiap nilai dikali bobotnya (${(i.bobot as Weight[]).map((x) => `${c.name(x.c!)} ${numText(x.w!).replace('.', ',')}%`).join(', ')}), lalu dijumlahkan dan dibulatkan ke ${i.desimal} angka di belakang koma.`,
});
