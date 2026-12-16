import { a1, colIndex, parseRef, rangeA1, type Rect } from '../ref';
import { encodeExcelText, escapeXml, parseAttrs, unescapeXml } from '../xml';
import { shiftFormula, toFileFormula } from '../formula';
import type { Scalar } from './types';

export interface CellOut {
  f?: string;
  v?: Scalar;
  s?: number;
  array?: string;
  cm?: number;
}
const ERROR = /^#(DIV\/0!|N\/A|NAME\?|NULL!|NUM!|REF!|VALUE!|SPILL!|CALC!|GETTING_DATA)$/;

function cellXml(p: string, ref: string, o: CellOut, oldStyle?: string): string {
  const s = o.s !== undefined ? String(o.s) : oldStyle;
  const st = s && s !== '0' ? ` s="${s}"` : '';
  const f = o.f === undefined ? '' : `<${p}f${o.array ? ` t="array" ref="${o.array}"` : ''}>${escapeXml(toFileFormula(o.f))}</${p}f>`;
  const v = o.v;
  const open = (t = '') => `<${p}c r="${ref}"${st}${t}${o.cm ? ` cm="${o.cm}"` : ''}>${f}`,
    end = `</${p}c>`;
  if (v === undefined || v === null || (v === '' && !f)) return f ? `${open()}${end}` : st ? `<${p}c r="${ref}"${st}/>` : '';
  if (typeof v === 'number')
    return Number.isFinite(v) ? `${open()}<${p}v>${v}</${p}v>${end}` : `${open(' t="e"')}<${p}v>#NUM!</${p}v>${end}`;
  if (typeof v === 'boolean') return `${open(' t="b"')}<${p}v>${v ? 1 : 0}</${p}v>${end}`;
  if (f) return `${open(` t="${ERROR.test(v) ? 'e' : 'str'}"`)}<${p}v>${encodeExcelText(v)}</${p}v>${end}`;
  if (ERROR.test(v)) return `${open(' t="e"')}<${p}v>${v}</${p}v>${end}`;
  return `${open(' t="inlineStr"')}<${p}is><${p}t${/^\s|\s$|\n/.test(v) ? ' xml:space="preserve"' : ''}>${encodeExcelText(v)}</${p}t></${p}is>${end}`;
}

/** Shared formula yang induknya tertimpa harus dibuka dulu, kalau tidak sel anaknya kehilangan rumus. */
function expandShared(data: string, touched: (r: number, c: number) => boolean): string {
  if (!data.includes('t="shared"')) return data;
  const re = /<((?:\w+:)?)c\b([^>]*)>\s*<(?:\w+:)?f\b([^>]*?)(\/>|>([\s\S]*?)<\/(?:\w+:)?f>)/g;
  const masters = new Map<string, { f: string; r: number; c: number }>(),
    broken = new Set<string>();
  for (const m of data.matchAll(re)) {
    const fa = parseAttrs(m[3]!),
      at = parseAttrs(m[2]!);
    if (fa.t !== 'shared' || !at.r) continue;
    const x = parseRef(at.r);
    if (m[5]) {
      masters.set(fa.si!, { f: unescapeXml(m[5]), r: x.r1, c: x.c1 });
      if (touched(x.r1, x.c1)) broken.add(fa.si!);
    }
  }
  if (!broken.size) return data;
  return data.replace(re, (m, p: string, ca: string, fs: string) => {
    const fa = parseAttrs(fs);
    if (fa.t !== 'shared' || !broken.has(fa.si!)) return m;
    const x = parseRef(parseAttrs(ca).r!),
      k = masters.get(fa.si!)!;
    return `<${p}c${ca}><${p}f>${escapeXml(shiftFormula(k.f, x.r1 - k.r, x.c1 - k.c))}</${p}f>`;
  });
}

/** Tulis sel ke XML sheet tanpa menyentuh bagian lain. */
export function patchSheetXml(xml: string, cells: Map<number, Map<number, CellOut>>, widths: Map<number, number> = new Map()): string {
  const p = /<((?:\w+:)?)worksheet\b/.exec(xml)?.[1] ?? '';
  if (cells.size) {
    const open = new RegExp(`<${p}sheetData\\b[^>]*?(/?)>`).exec(xml);
    if (!open) throw new Error('sheetData tidak ada');
    const start = open.index + open[0].length;
    const end = open[1] ? start : xml.indexOf(`</${p}sheetData>`, start);
    const data = open[1] ? '' : expandShared(xml.slice(start, end), (r, c) => !!cells.get(r)?.has(c));
    const out: string[] = [];
    const todo = [...cells.keys()].sort((a, b) => a - b);
    let ti = 0,
      last = -1,
      pos = 0;
    const box: Rect = { r1: Infinity, c1: Infinity, r2: -1, c2: -1 };
    const rowOf = (r: number, attrs: string, inner: string): string => {
      const add = cells.get(r)!;
      const pieces: [number, string][] = [];
      let c = -1;
      for (const m of inner.matchAll(new RegExp(`<${p}c\\b([^>]*?)(?:/>|>[\\s\\S]*?</${p}c>)`, 'g'))) {
        const at = parseAttrs(m[1]!);
        c = at.r ? colIndex(at.r.replace(/\d+$/, '')) : c + 1;
        const n = add.get(c);
        pieces.push([c, n ? cellXml(p, a1(r, c), n, at.s) : m[0]]);
        if (n) add.delete(c);
      }
      for (const [k, v] of add) pieces.push([k, cellXml(p, a1(r, k), v)]);
      pieces.sort((x, y) => x[0] - y[0]);
      if (pieces.length) {
        box.r1 = Math.min(box.r1, r);
        box.r2 = Math.max(box.r2, r);
        box.c1 = Math.min(box.c1, pieces[0]![0]);
        box.c2 = Math.max(box.c2, pieces.at(-1)![0]);
      }
      const keep = attrs.replace(/\sspans="[^"]*"/, '');
      return `<${p}row${/\sr="/.test(keep) ? keep : ` r="${r + 1}"${keep}`}>${pieces.map((x) => x[1]).join('')}</${p}row>`;
    };
    const rowRe = new RegExp(`<${p}row\\b([^>]*?)(?:/>|>([\\s\\S]*?)</${p}row>)`, 'g');
    for (let m; (m = rowRe.exec(data));) {
      const at = /\sr="(\d+)"/.exec(m[1]!);
      const r = at ? +at[1]! - 1 : last + 1;
      last = r;
      if (ti < todo.length && todo[ti]! <= r) {
        out.push(data.slice(pos, m.index));
        pos = m.index;
        while (ti < todo.length && todo[ti]! < r) out.push(rowOf(todo[ti++]!, '', ''));
        if (todo[ti] === r) {
          out.push(rowOf(r, m[1]!, m[2] ?? ''));
          pos = m.index + m[0].length;
          ti++;
        }
      }
    }
    out.push(data.slice(pos));
    while (ti < todo.length) out.push(rowOf(todo[ti++]!, '', ''));
    xml = `${xml.slice(0, open.index)}<${p}sheetData>${out.join('')}</${p}sheetData>${xml.slice(open[1] ? start : end + `</${p}sheetData>`.length)}`;
    if (box.r2 >= 0)
      xml = xml.replace(new RegExp(`(<${p}dimension\\b[^>]*\\sref=")([^"]*)"`), (_, a: string, ref: string) => {
        const d = parseRef(ref);
        return `${a}${rangeA1({ r1: Math.min(d.r1, box.r1), c1: Math.min(d.c1, box.c1), r2: Math.max(d.r2, box.r2), c2: Math.max(d.c2, box.c2) })}"`;
      });
  }
  return widths.size ? patchCols(xml, p, widths) : xml;
}

function patchCols(xml: string, p: string, widths: Map<number, number>): string {
  const m = new RegExp(`<${p}cols>([\\s\\S]*?)</${p}cols>`).exec(xml);
  const cols: { min: number; max: number; a: Record<string, string> }[] = [];
  for (const c of (m?.[1] ?? '').matchAll(new RegExp(`<${p}col\\b([^>]*?)/?>`, 'g'))) {
    const a = parseAttrs(c[1]!);
    cols.push({ min: +a.min!, max: +a.max!, a });
  }
  for (const [c, w] of widths) {
    const n = c + 1;
    const i = cols.findIndex((x) => x.min <= n && n <= x.max);
    const old = i >= 0 ? cols[i]! : undefined;
    const parts: typeof cols = [];
    if (old && old.min < n) parts.push({ ...old, max: n - 1 });
    parts.push({ min: n, max: n, a: { ...old?.a, width: String(w), customWidth: '1' } });
    if (old && old.max > n) parts.push({ ...old, min: n + 1 });
    if (old) cols.splice(i, 1, ...parts);
    else cols.push(...parts);
  }
  cols.sort((x, y) => x.min - y.min);
  const body = `<${p}cols>${cols
    .map(
      (c) =>
        `<${p}col ${Object.entries({ ...c.a, min: String(c.min), max: String(c.max) })
          .map(([k, v]) => `${k}="${escapeXml(v)}"`)
          .join(' ')}/>`,
    )
    .join('')}</${p}cols>`;
  if (m) return xml.slice(0, m.index) + body + xml.slice(m.index + m[0].length);
  const at = xml.search(new RegExp(`<${p}sheetData\\b`));
  return xml.slice(0, at) + body + xml.slice(at);
}
