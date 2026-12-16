import type { ActionDef } from '../actions/types';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}.#/!&%]+/gu, ' ').trim();
/** Kata yang tidak membantu memilih aksi. */
const STOP = new Set('yang dan di ke dari untuk dengan cara gimana bagaimana mau pakai buat bikin rumus excel saya aku itu ini nya'.split(' '));

/** Jarak edit, berhenti begitu melewati batas. */
function near(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev2: number[] = [], prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]; let v = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2]! + 1);
      row.push(v); low = Math.min(low, v);
    }
    if (low > max) return false; prev2 = prev; prev = row;
  }
  return prev[b.length]! <= max;
}
function wordScore(q: string, words: string[]): number {
  let best = 0;
  for (const w of words) {
    if (w === q) return 10;
    if (w.startsWith(q)) best = Math.max(best, 7);
    else if (q.length > 3 && w.includes(q)) best = Math.max(best, 4);
    else if (q.length > 3 && near(q, w, q.length > 6 ? 2 : 1)) best = Math.max(best, 3);
  }
  return best;
}
const index = new WeakMap<ActionDef, { label: string; l: string[]; k: string[]; keys: string[] }>();
function words(a: ActionDef) {
  let x = index.get(a);
  if (!x) { const label = norm(a.label), keys = a.keywords.map(norm); index.set(a, (x = { label, l: label.split(' '), k: keys.flatMap((s) => s.split(' ')), keys })); }
  return x;
}

export function search(actions: ActionDef[], query: string, limit = 12): ActionDef[] {
  const q = norm(query); if (!q) return [];
  const all = q.split(' '), terms = all.filter((w) => !STOP.has(w)); if (!terms.length) terms.push(...all);
  return actions.map((a, i) => {
    const x = words(a); let s = x.keys.includes(q) ? 25 : x.label.includes(q) ? 15 : x.keys.some((k) => k.startsWith(q)) ? 12 : 0, hits = 0;
    for (const t of terms) { const n = Math.max(wordScore(t, x.l), wordScore(t, x.k) * 0.8); if (n) hits++; s += n; }
    return { a, i, s: hits === terms.length ? s + 5 : hits >= Math.ceil(terms.length / 2) ? s * 0.6 : s >= 12 ? s : 0 };
  }).filter((x) => x.s > 0).sort((x, y) => y.s - x.s || x.i - y.i).slice(0, limit).map((x) => x.a);
}
