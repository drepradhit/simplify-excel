import { bool, child, childrenOf, descendants, escapeXml, type XNode } from '../xml';
import { tint, type Theme } from './styles';

export type Lookup = (ref: string) => (string | number | null)[];
interface Series {
  name: string;
  cats: string[];
  vals: (number | null)[];
  xs: (number | null)[];
  color: string;
  points: Record<number, string>;
  line: boolean;
  marker: boolean;
}
interface Plot {
  kind: 'bar' | 'line' | 'area' | 'pie' | 'doughnut' | 'scatter' | 'radar';
  horizontal: boolean;
  grouping: string;
  series: Series[];
  gap: number;
  overlap: number;
  secondary: boolean;
}

// Math.max(...daftar) gagal kalau titik grafiknya ratusan ribu
const maxOf = (a: number[]) => a.reduce((m, x) => Math.max(m, x), -Infinity);
const minOf = (a: number[]) => a.reduce((m, x) => Math.min(m, x), Infinity);
const KINDS: Record<string, Plot['kind']> = {
  barChart: 'bar',
  lineChart: 'line',
  areaChart: 'area',
  pieChart: 'pie',
  doughnutChart: 'doughnut',
  scatterChart: 'scatter',
  radarChart: 'radar',
};

/** Warna DrawingML: srgbClr, schemeClr, atau sysClr beserta lumMod/lumOff/tint/shade. */
export function drawingColor(n: XNode | undefined, th: Theme): string | undefined {
  const c = n?.children.find((x) => /Clr$/.test(x.name));
  if (!c) return undefined;
  const names: Record<string, number> = {
    bg1: 0,
    lt1: 0,
    tx1: 1,
    dk1: 1,
    bg2: 2,
    lt2: 2,
    tx2: 3,
    dk2: 3,
    accent1: 4,
    accent2: 5,
    accent3: 6,
    accent4: 7,
    accent5: 8,
    accent6: 9,
    hlink: 10,
    folHlink: 11,
  };
  let hex =
    c.name === 'srgbClr' ? c.attrs.val : c.name === 'schemeClr' ? th.colors[names[c.attrs.val ?? ''] ?? 1] : (c.attrs.lastClr ?? '000000');
  if (!hex) return undefined;
  const mod = (k: string) => {
    const v = child(c, k)?.attrs.val;
    return v === undefined ? undefined : +v / 100000;
  };
  const lm = mod('lumMod'),
    lo = mod('lumOff'),
    ti = mod('tint'),
    sh = mod('shade');
  if (lo !== undefined) hex = tint(hex, lo);
  else if (lm !== undefined) hex = tint(hex, lm - 1);
  if (ti !== undefined) hex = tint(hex, 1 - ti);
  if (sh !== undefined) hex = tint(hex, sh - 1);
  return `#${hex}`;
}
export function fillOf(sp: XNode | undefined, th: Theme): string | undefined {
  if (!sp) return undefined;
  if (child(sp, 'noFill')) return 'none';
  const g = childrenOf(child(sp, 'gradFill', 'gsLst'), 'gs')[0];
  return drawingColor(child(sp, 'solidFill'), th) ?? drawingColor(g, th);
}

const richText = (n: XNode | undefined) =>
  descendants(n, 'p')
    .map((p) =>
      descendants(p, 't')
        .map((t) => t.text)
        .join(''),
    )
    .join('\n')
    .trim();
const cacheOf = (n: XNode | undefined, lookup: Lookup): (string | number | null)[] => {
  const ref = n?.children.find((c) => /Ref$/.test(c.name)) ?? n;
  const cache = ref?.children.find((c) => /(Cache|Lit)$/.test(c.name)) ?? ref;
  const pts = descendants(cache, 'pt');
  const f = child(ref, 'f')?.text;
  if (!pts.length) return f ? lookup(f) : [];
  const out: (string | number | null)[] = Array(Math.max(+(child(cache, 'ptCount')?.attrs.val ?? 0), pts.length)).fill(null);
  const lvl = child(cache, 'lvl');
  for (const p of lvl ? childrenOf(lvl, 'pt') : pts) out[+p.attrs.idx!] = child(p, 'v')?.text ?? null;
  return out;
};
const nums = (a: (string | number | null)[]) => a.map((v) => (v === null || v === '' || Number.isNaN(+v) ? null : +v));

export function niceScale(lo: number, hi: number, ticks = 6): number[] {
  if (lo === hi) hi = lo + 1;
  const raw = (hi - lo) / ticks,
    mag = 10 ** Math.floor(Math.log10(raw)),
    step = [1, 2, 5, 10].map((k) => k * mag).find((s) => s >= raw)!;
  const a = Math.floor(lo / step) * step,
    out: number[] = [];
  for (let v = a; v < hi + step * 0.999; v += step) out.push(+v.toPrecision(12));
  return out;
}
const fmt = (v: number) => (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : String(+v.toPrecision(6)));
const T = (x: number, y: number, s: string, o: { size?: number; anchor?: string; fill?: string; rot?: number; bold?: boolean } = {}) =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.size ?? 12}" text-anchor="${o.anchor ?? 'middle'}" fill="${o.fill ?? '#595959'}"${o.bold ? ' font-weight="bold"' : ''}${o.rot ? ` transform="rotate(${o.rot} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${escapeXml(s)}</text>`;
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Calibri, Carlito, Arial, sans-serif">${body}</svg>`;

export function placeholderSvg(w: number, h: number, label: string): string {
  const words = `${label}. Tidak tampil di sini, tetap ada di file hasil.`.split(' '),
    max = Math.max(8, Math.floor((w - 16) / 6.5)),
    lines: string[] = [''];
  for (const x of words)
    if (`${lines.at(-1)} ${x}`.trim().length > max) lines.push(x);
    else lines[lines.length - 1] = `${lines.at(-1)} ${x}`.trim();
  return svg(
    w,
    h,
    `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" fill="#F5F7F6" stroke="#7C8781" stroke-dasharray="4 3"/>${lines.map((l, i) => T(w / 2, h / 2 + 4 + (i - (lines.length - 1) / 2) * 16, l, { fill: '#5A635E' })).join('')}`,
  );
}

/** Null berarti jenis grafiknya tidak bisa digambar, jadi pemanggil memakai penanda. */
export function chartSvg(root: XNode, w: number, h: number, th: Theme, lookup: Lookup): string | null {
  const chart = child(root, 'chart'),
    area = child(chart, 'plotArea');
  if (!area) return null;
  const groups = area.children.filter((c) => /Chart$/.test(c.name));
  if (!groups.length || groups.some((g) => !KINDS[g.name])) return null;
  const palette = (i: number) => {
    const c = `#${th.colors[4 + (i % 6)]}`;
    return i < 6 ? c : `#${tint(c.slice(1), -0.4)}`;
  };
  const axisPos = new Map(area.children.filter((c) => /Ax$/.test(c.name)).map((a) => [child(a, 'axId')?.attrs.val, a]));
  let n = 0;
  const plots = groups.map((g): Plot => {
    const kind = KINDS[g.name]!;
    const vAx = childrenOf(g, 'axId')
      .map((a) => axisPos.get(a.attrs.val))
      .find((a) => a?.name === 'valAx');
    return {
      kind,
      horizontal: child(g, 'barDir')?.attrs.val === 'bar',
      grouping: child(g, 'grouping')?.attrs.val ?? 'standard',
      gap: +(child(g, 'gapWidth')?.attrs.val ?? 150),
      overlap: +(child(g, 'overlap')?.attrs.val ?? 0),
      secondary:
        kind !== 'scatter' && ['r', 't'].includes(child(vAx, 'axPos')?.attrs.val ?? '') && child(vAx, 'crosses')?.attrs.val === 'max',
      series: childrenOf(g, 'ser').map((s): Series => {
        const i = n++;
        const sp = child(s, 'spPr'),
          ln = child(sp, 'ln');
        const isLine = kind === 'line' || kind === 'scatter' || kind === 'radar';
        const style = child(g, 'scatterStyle')?.attrs.val;
        return {
          name: String(cacheOf(child(s, 'tx'), lookup)[0] ?? child(s, 'tx', 'v')?.text ?? `Series${i + 1}`),
          cats: cacheOf(child(s, 'cat'), lookup).map((v) => String(v ?? '')),
          vals: nums(cacheOf(child(s, 'val') ?? child(s, 'yVal'), lookup)),
          xs: nums(cacheOf(child(s, 'xVal'), lookup)),
          color: (isLine ? drawingColor(child(ln, 'solidFill'), th) : fillOf(sp, th)) ?? palette(i),
          points: Object.fromEntries(
            childrenOf(s, 'dPt')
              .map((p) => [child(p, 'idx')?.attrs.val, fillOf(child(p, 'spPr'), th)])
              .filter((x) => x[1]),
          ),
          line: !child(ln, 'noFill') && !(kind === 'scatter' && style === 'marker'),
          marker:
            kind === 'scatter'
              ? child(s, 'marker', 'symbol')?.attrs.val !== 'none'
              : !!child(s, 'marker') && child(s, 'marker', 'symbol')?.attrs.val !== 'none',
        };
      }),
    };
  });
  const all = plots.flatMap((p) => p.series);
  if (!all.length) return null;
  const bg = fillOf(child(root, 'spPr'), th) ?? '#FFFFFF',
    stroke = child(root, 'spPr', 'ln', 'noFill') ? 'none' : (drawingColor(child(root, 'spPr', 'ln', 'solidFill'), th) ?? '#D9D9D9');
  let out = `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" fill="${bg}" stroke="${stroke}"/>`;
  const title = child(chart, 'title');
  const tt = title
    ? richText(child(title, 'tx')) || (all.length === 1 ? all[0]!.name : 'Judul Grafik')
    : all.length === 1 && !bool(child(chart, 'autoTitleDeleted')?.attrs.val) && !title
      ? all[0]!.name
      : '';
  let top = 12;
  if (tt) {
    out += T(w / 2, 26, tt, { size: 18 });
    top = 42;
  }
  const round = plots[0]!.kind === 'pie' || plots[0]!.kind === 'doughnut';
  const pieColor = (s: Series, i: number) => s.points[i] ?? palette(i);
  const items = round
    ? all[0]!.vals.map((_, i) => [all[0]!.cats[i] ?? String(i + 1), pieColor(all[0]!, i)] as const)
    : all.map((s) => [s.name, s.color] as const);
  const leg = child(chart, 'legend'),
    pos = leg ? (child(leg, 'legendPos')?.attrs.val ?? 'r') : '';
  let right = w - 16,
    bottom = h - 12;
  const wid = (s: string) => s.length * 6.2 + 22;
  const key = (x: number, y: number, [s, c]: readonly [string, string]) =>
    `<rect x="${x.toFixed(1)}" y="${y - 8}" width="8" height="8" fill="${c}"/>${T(x + 12, y, s, { anchor: 'start' })}`;
  if (pos === 'b' || pos === 't') {
    const tw = items.reduce((a, i) => a + wid(i[0]), 0);
    let x = (w - tw) / 2;
    const y = pos === 'b' ? h - 10 : top + 8;
    for (const i of items) {
      out += key(x, y, i);
      x += wid(i[0]);
    }
    if (pos === 'b') bottom -= 20;
    else top += 20;
  } else if (pos) {
    const lw = Math.max(...items.map((i) => wid(i[0])));
    const y0 = (top + bottom) / 2 - (items.length - 1) * 9;
    items.forEach((i, k) => {
      out += key(pos === 'l' ? 10 : w - lw - 4, y0 + k * 18, i);
    });
    right -= lw;
  }
  if (round) {
    const s = all[0]!,
      sum = s.vals.reduce<number>((a, v) => a + Math.abs(v ?? 0), 0) || 1,
      cx = (16 + right) / 2,
      cy = (top + bottom) / 2,
      R = Math.max(5, Math.min(right - 16, bottom - top) / 2 - 4),
      hole = plots[0]!.kind === 'doughnut' ? R * (+(child(groups[0], 'holeSize')?.attrs.val ?? 50) / 100) : 0;
    let a = -Math.PI / 2;
    s.vals.forEach((v, i) => {
      const d = (Math.abs(v ?? 0) / sum) * Math.PI * 2,
        b = a + Math.min(d, Math.PI * 2 - 1e-4),
        L = d > Math.PI ? 1 : 0,
        p = (r: number, t: number) => `${(cx + r * Math.cos(t)).toFixed(2)} ${(cy + r * Math.sin(t)).toFixed(2)}`;
      out += `<path d="M${p(R, a)}A${R} ${R} 0 ${L} 1 ${p(R, b)}${hole ? `L${p(hole, b)}A${hole} ${hole} 0 ${L} 0 ${p(hole, a)}` : `L${cx} ${cy}`}Z" fill="${pieColor(s, i)}" stroke="#fff" stroke-width="1.5"/>`;
      a += d;
    });
    return svg(w, h, out);
  }
  if (plots[0]!.kind === 'radar') {
    const cx = (16 + right) / 2,
      cy = (top + bottom) / 2 + 4,
      R = Math.max(5, Math.min(right - 16, bottom - top) / 2 - 18),
      N = Math.max(...all.map((s) => s.vals.length)),
      tk = niceScale(0, maxOf(all.flatMap((s) => s.vals.map((v) => v ?? 0))), 4),
      mx = tk.at(-1)!,
      pt = (i: number, v: number) => {
        const t = -Math.PI / 2 + (i / N) * Math.PI * 2;
        return `${(cx + ((R * v) / mx) * Math.cos(t)).toFixed(1)},${(cy + ((R * v) / mx) * Math.sin(t)).toFixed(1)}`;
      };
    for (const v of tk)
      out += `<polygon points="${Array.from({ length: N }, (_, i) => pt(i, v)).join(' ')}" fill="none" stroke="#D9D9D9"/>`;
    all[0]!.cats.forEach((c, i) => {
      const [x, y] = pt(i, mx * 1.12)
        .split(',')
        .map(Number);
      out += T(x!, y! + 4, c);
    });
    for (const s of all)
      out += `<polygon points="${s.vals.map((v, i) => pt(i, v ?? 0)).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2.25"/>`;
    return svg(w, h, out);
  }
  const horiz = plots.some((p) => p.horizontal),
    scatter = plots[0]!.kind === 'scatter',
    N = Math.max(...all.map((s) => s.vals.length)),
    cats = all.find((s) => s.cats.length)?.cats ?? Array.from({ length: N }, (_, i) => String(i + 1));
  const stackOf = (p: Plot) => /stacked/i.test(p.grouping),
    pct = (p: Plot) => p.grouping === 'percentStacked';
  const tops = (p: Plot) => {
    const pos0 = Array<number>(N).fill(0),
      neg = Array<number>(N).fill(0),
      tot = pos0.map((_, i) => p.series.reduce((a, s) => a + Math.abs(s.vals[i] ?? 0), 0) || 1);
    return p.series.map((s) =>
      Array.from({ length: N }, (_, i): [number, number] => {
        const v = (s.vals[i] ?? 0) / (pct(p) ? tot[i]! : 1);
        if (!stackOf(p)) return [0, v];
        const acc = v < 0 ? neg : pos0,
          a = acc[i]!;
        acc[i] = a + v;
        return [a, a + v];
      }),
    );
  };
  const spans = new Map(plots.map((p) => [p, tops(p)]));
  const scaleFor = (ps: Plot[]) => {
    const vs = ps.flatMap((p) => spans.get(p)!.flat(2));
    const ax = area.children.find((c) => c.name === 'valAx' && ps[0]!.secondary === (child(c, 'crosses')?.attrs.val === 'max'));
    const mn = child(ax, 'scaling', 'min')?.attrs.val,
      mx = child(ax, 'scaling', 'max')?.attrs.val;
    const lo = Math.min(0, ...vs),
      hi = Math.max(0, ...vs);
    let t = niceScale(mn ? +mn : lo, mx ? +mx : hi);
    if (mx) t = t.filter((v) => v <= +mx + 1e-9);
    return ps.some(pct) ? [0, 0.2, 0.4, 0.6, 0.8, 1] : t;
  };
  const prim = plots.filter((p) => !p.secondary),
    sec = plots.filter((p) => p.secondary);
  const ticks = scaleFor(prim.length ? prim : plots),
    ticks2 = prim.length && sec.length ? scaleFor(sec) : null;
  const label = (v: number) => (prim.some(pct) ? `${Math.round(v * 100)}%` : fmt(v));
  const left =
    16 +
    (horiz ? Math.min(w * 0.3, maxOf(cats.map((c) => c.length)) * 6.4) : Math.max(...ticks.map((t) => label(t).length)) * 6.4) +
    6;
  bottom -= 18;
  if (ticks2) right -= Math.max(...ticks2.map((t) => fmt(t).length)) * 6.4 + 4;
  const PW = right - left,
    PH = bottom - top,
    frac = (v: number, t: number[]) => (v - t[0]!) / (t.at(-1)! - t[0]!);
  const xt = scatter
    ? niceScale(
        Math.min(0, minOf(all.flatMap((s) => s.xs.map((x) => x ?? 0)))),
        maxOf(all.flatMap((s) => (s.xs.length ? s.xs.map((x) => x ?? 0) : [s.vals.length]))),
      )
    : [];
  const deleted = (k: RegExp) => area.children.some((c) => k.test(c.name) && bool(child(c, 'delete')?.attrs.val));
  const grid = area.children.some((c) => c.name === 'valAx' && child(c, 'majorGridlines'));
  for (const t of ticks) {
    const f = frac(t, ticks);
    if (horiz) {
      const x = left + f * PW;
      if (grid || t === 0) out += `<path d="M${x.toFixed(1)} ${top}V${bottom}" stroke="#D9D9D9"/>`;
      if (!deleted(/^valAx/)) out += T(x, bottom + 15, label(t));
    } else {
      const y = bottom - f * PH;
      if (grid || t === 0) out += `<path d="M${left} ${y.toFixed(1)}H${right}" stroke="#D9D9D9"/>`;
      if (!deleted(/^valAx/)) out += T(left - 6, y + 4, label(t), { anchor: 'end' });
    }
  }
  ticks2?.forEach((t) => {
    out += T(right + 4, bottom - frac(t, ticks2) * PH + 4, fmt(t), { anchor: 'start' });
  });
  if (scatter)
    xt.forEach((t) => {
      out += T(left + frac(t, xt) * PW, bottom + 15, fmt(t));
    });
  else if (!deleted(/^(cat|date)Ax/)) {
    const step = horiz ? 1 : Math.ceil((maxOf(cats.map((c) => c.length)) * 6.4) / (PW / N));
    cats.forEach((c, i) => {
      if (i % step) return;
      out += horiz ? T(left - 6, bottom - ((i + 0.5) * PH) / N + 4, c, { anchor: 'end' }) : T(left + ((i + 0.5) * PW) / N, bottom + 15, c);
    });
  }
  for (const p of plots) {
    const t = p.secondary && ticks2 ? ticks2 : ticks,
      sp = spans.get(p)!,
      Y = (v: number) => bottom - frac(v, t) * PH,
      slot = (horiz ? PH : PW) / N;
    p.series.forEach((s, k) => {
      if (p.kind === 'bar') {
        const st = stackOf(p),
          m = st ? 1 : p.series.length,
          ov = st ? 0 : p.overlap / 100,
          bw = slot / (m - (m - 1) * ov + p.gap / 100);
        sp[k]!.forEach(([a, b], i) => {
          if (s.vals[i] == null) return;
          const off = slot * i + (slot - bw * (m - (m - 1) * ov)) / 2 + (st ? 0 : k * bw * (1 - ov)),
            f0 = frac(Math.min(a, b), t),
            f1 = frac(Math.max(a, b), t),
            c = s.points[i] ?? s.color;
          out += horiz
            ? `<rect x="${(left + f0 * PW).toFixed(1)}" y="${(bottom - off - bw).toFixed(1)}" width="${((f1 - f0) * PW).toFixed(1)}" height="${bw.toFixed(1)}" fill="${c}"/>`
            : `<rect x="${(left + off).toFixed(1)}" y="${(bottom - f1 * PH).toFixed(1)}" width="${bw.toFixed(1)}" height="${((f1 - f0) * PH).toFixed(1)}" fill="${c}"/>`;
        });
        return;
      }
      const areaX = (i: number) => left + (N > 1 ? i / (N - 1) : 0.5) * PW;
      if (p.kind === 'area') {
        const up = sp[k]!.map((v, i) => `${areaX(i).toFixed(1)},${Y(v[1]).toFixed(1)}`),
          dn = sp[k]!.map((v, i) => `${areaX(i).toFixed(1)},${Y(v[0]).toFixed(1)}`).reverse();
        out += `<polygon points="${[...up, ...dn].join(' ')}" fill="${s.color}"/>`;
        return;
      }
      const pts = sp[k]!.flatMap((v, i) =>
        s.vals[i] == null ? [] : [[scatter ? left + frac(s.xs[i] ?? i + 1, xt) * PW : left + slot * (i + 0.5), Y(v[1])] as const],
      );
      if (s.line)
        out += `<polyline points="${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (s.marker)
        pts.forEach(([x, y]) => {
          out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${s.color}"/>`;
        });
    });
  }
  return svg(w, h, out);
}

export function sparklineSvg(vals: (number | null)[], type: string, w: number, h: number, color: string, neg: string): string {
  const v = vals.filter((x): x is number => x !== null);
  if (!v.length) return svg(w, h, '');
  const px = 4,
    py = 3,
    W = w - px * 2,
    H = h - py * 2,
    n = vals.length;
  if (type === 'line') {
    const lo = minOf(v),
      hi = maxOf(v);
    return svg(
      w,
      h,
      `<polyline fill="none" stroke="${color}" stroke-width="1" points="${vals.flatMap((x, i) => (x === null ? [] : [`${(px + (i / Math.max(1, n - 1)) * W).toFixed(1)},${(py + H - ((x - lo) / (hi - lo || 1)) * H).toFixed(1)}`])).join(' ')}"/>`,
    );
  }
  const val = type === 'stacked' ? vals.map((x) => (x === null ? null : Math.sign(x))) : vals,
    lo = Math.min(0, ...val.map((x) => x ?? 0)),
    hi = Math.max(0, ...val.map((x) => x ?? 0)),
    y = (x: number) => py + H - ((x - lo) / (hi - lo || 1)) * H;
  return svg(
    w,
    h,
    val
      .map((x, i) =>
        x
          ? `<rect x="${(px + (i * W) / n + 1).toFixed(1)}" y="${Math.min(y(0), y(x)).toFixed(1)}" width="${Math.max(1, W / n - 2).toFixed(1)}" height="${Math.max(1, Math.abs(y(x) - y(0))).toFixed(1)}" fill="${x < 0 ? neg : color}"/>`
          : '',
      )
      .join(''),
  );
}

/** Bentuk sederhana dan text box. Null kalau bentuknya tidak dikenal. */
export function shapeSvg(sp: XNode, w: number, h: number, th: Theme): string | null {
  const pr = child(sp, 'spPr'),
    g = child(pr, 'prstGeom')?.attrs.prst;
  const text = richText(child(sp, 'txBody'));
  if (!g || child(sp, 'txBody', 'bodyPr', 'prstTxWarp')) return null;
  const isBox = child(sp, 'nvSpPr', 'cNvSpPr')?.attrs.txBox === '1';
  const styled = !!child(sp, 'style');
  const fill = fillOf(pr, th) ?? (styled && !isBox ? drawingColor(child(sp, 'style', 'fillRef'), th) : undefined) ?? 'none';
  const ln = child(pr, 'ln');
  const sw = +(ln?.attrs.w ?? 9525) / 9525,
    stroke = child(ln, 'noFill')
      ? 'none'
      : (drawingColor(child(ln, 'solidFill'), th) ??
        (styled && !isBox ? drawingColor(child(sp, 'style', 'lnRef'), th) : undefined) ??
        'none');
  const o = sw / 2,
    W = w - sw,
    H = h - sw,
    a = `fill="${fill}" stroke="${stroke}" stroke-width="${sw}"`;
  const poly = (p: [number, number][]) => `<polygon points="${p.map(([x, y]) => `${o + x * W},${o + y * H}`).join(' ')}" ${a}/>`;
  const shapes: Record<string, () => string> = {
    rect: () => `<rect x="${o}" y="${o}" width="${W}" height="${H}" ${a}/>`,
    roundRect: () => `<rect x="${o}" y="${o}" width="${W}" height="${H}" rx="${Math.min(W, H) * 0.1667}" ${a}/>`,
    ellipse: () => `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${W / 2}" ry="${H / 2}" ${a}/>`,
    triangle: () =>
      poly([
        [0.5, 0],
        [1, 1],
        [0, 1],
      ]),
    diamond: () =>
      poly([
        [0.5, 0],
        [1, 0.5],
        [0.5, 1],
        [0, 0.5],
      ]),
    line: () => `<path d="M${o} ${o}L${w - o} ${h - o}" ${a}/>`,
    straightConnector1: () => `<path d="M${o} ${o}L${w - o} ${h - o}" ${a}/>`,
    rightArrow: () =>
      poly([
        [0, 0.25],
        [0.7, 0.25],
        [0.7, 0],
        [1, 0.5],
        [0.7, 1],
        [0.7, 0.75],
        [0, 0.75],
      ]),
    leftArrow: () =>
      poly([
        [1, 0.25],
        [0.3, 0.25],
        [0.3, 0],
        [0, 0.5],
        [0.3, 1],
        [0.3, 0.75],
        [1, 0.75],
      ]),
    downArrow: () =>
      poly([
        [0.25, 0],
        [0.25, 0.7],
        [0, 0.7],
        [0.5, 1],
        [1, 0.7],
        [0.75, 0.7],
        [0.75, 0],
      ]),
    upArrow: () =>
      poly([
        [0.25, 1],
        [0.25, 0.3],
        [0, 0.3],
        [0.5, 0],
        [1, 0.3],
        [0.75, 0.3],
        [0.75, 1],
      ]),
  };
  const draw = shapes[g];
  if (!draw) return null;
  let body = draw();
  if (text) {
    const r = descendants(child(sp, 'txBody'), 'rPr')[0];
    const size = +(r?.attrs.sz ?? 1100) / 75,
      fillT =
        drawingColor(child(r, 'solidFill'), th) ??
        (styled && !isBox ? drawingColor(child(sp, 'style', 'fontRef'), th) : undefined) ??
        '#000000',
      algn = descendants(child(sp, 'txBody'), 'pPr')[0]?.attrs.algn,
      anc = child(sp, 'txBody', 'bodyPr')?.attrs.anchor,
      max = Math.max(4, Math.floor((w - 18) / (size * 0.5))),
      lines: string[] = [];
    for (const para of text.split('\n')) {
      let cur = '';
      for (const x of para.split(' '))
        if (`${cur} ${x}`.trim().length > max) {
          lines.push(cur);
          cur = x;
        } else cur = `${cur} ${x}`.trim();
      lines.push(cur);
    }
    const lh = size * 1.22,
      y0 = anc === 'ctr' ? (h - lines.length * lh) / 2 + size : anc === 'b' ? h - lines.length * lh - 4 + size : 4 + size,
      x = algn === 'ctr' ? w / 2 : algn === 'r' ? w - 9 : 9;
    lines.forEach((l, i) => {
      body += T(x, y0 + i * lh, l, {
        size,
        fill: fillT,
        anchor: algn === 'ctr' ? 'middle' : algn === 'r' ? 'end' : 'start',
        bold: bool(r?.attrs.b),
      });
    });
  }
  return svg(w, h, body);
}
