import type { IStyleData, IStyleBase, IBorderStyleData } from '@univerjs/core';
import { bool, child, childrenOf, type XNode } from '../xml';

const INDEXED =
  '000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333'.split(
    ' ',
  );
const OFFICE_THEME = [
  'FFFFFF',
  '000000',
  'E7E6E6',
  '44546A',
  '4472C4',
  'ED7D31',
  'A5A5A5',
  'FFC000',
  '5B9BD5',
  '70AD47',
  '0563C1',
  '954F72',
];
export const BUILTIN_FORMATS: Record<number, string> = {
  1: '0',
  2: '0.00',
  3: '#,##0',
  4: '#,##0.00',
  9: '0%',
  10: '0.00%',
  11: '0.00E+00',
  12: '# ?/?',
  13: '# ??/??',
  14: 'dd/mm/yyyy',
  15: 'd-mmm-yy',
  16: 'd-mmm',
  17: 'mmm-yy',
  18: 'h:mm AM/PM',
  19: 'h:mm:ss AM/PM',
  20: 'h:mm',
  21: 'h:mm:ss',
  22: 'dd/mm/yyyy h:mm',
  37: '#,##0;-#,##0',
  38: '#,##0;[Red]-#,##0',
  39: '#,##0.00;-#,##0.00',
  40: '#,##0.00;[Red]-#,##0.00',
  41: '_-* #,##0_-;-* #,##0_-;_-* "-"_-;_-@_-',
  42: '_-"Rp"* #,##0_-;-"Rp"* #,##0_-;_-"Rp"* "-"_-;_-@_-',
  43: '_-* #,##0.00_-;-* #,##0.00_-;_-* "-"??_-;_-@_-',
  44: '_-"Rp"* #,##0.00_-;-"Rp"* #,##0.00_-;_-"Rp"* "-"??_-;_-@_-',
  45: 'mm:ss',
  46: '[h]:mm:ss',
  47: 'mm:ss.0',
  48: '##0.0E+0',
  49: '@',
};

const BORDER: Record<string, number> = {
  thin: 1,
  hair: 2,
  dotted: 3,
  dashed: 4,
  dashDot: 5,
  dashDotDot: 6,
  double: 7,
  medium: 8,
  mediumDashed: 9,
  mediumDashDot: 10,
  mediumDashDotDot: 11,
  slantDashDot: 12,
  thick: 13,
};
const HALIGN: Record<string, number> = { left: 1, center: 2, right: 3, justify: 4, fill: 1, centerContinuous: 2, distributed: 6 };
const VALIGN: Record<string, number> = { top: 1, center: 2, bottom: 3, justify: 1, distributed: 2 };

export class Theme {
  colors = OFFICE_THEME;
  minor = 'Calibri';
  major = 'Calibri Light';
  indexed = INDEXED;
  constructor(theme?: XNode) {
    const scheme = child(theme, 'themeElements', 'clrScheme');
    if (scheme) {
      const get = (n: string, i: number) => {
        const c = child(scheme, n)?.children[0];
        return (c?.attrs.lastClr ?? c?.attrs.val ?? OFFICE_THEME[i]!).slice(-6).toUpperCase();
      };
      // Indeks tema di sel menukar pasangan gelap/terang dibanding urutan di file tema
      this.colors = ['lt1', 'dk1', 'lt2', 'dk2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'].map(
        get,
      );
    }
    this.minor = child(theme, 'themeElements', 'fontScheme', 'minorFont', 'latin')?.attrs.typeface || this.minor;
    this.major = child(theme, 'themeElements', 'fontScheme', 'majorFont', 'latin')?.attrs.typeface || this.major;
  }
  color(n: XNode | undefined): string | undefined {
    if (!n) return undefined;
    const a = n.attrs;
    if (bool(a.auto)) return undefined;
    let hex = a.rgb
      ? a.rgb.slice(-6)
      : a.theme !== undefined
        ? this.colors[+a.theme]
        : a.indexed !== undefined
          ? +a.indexed >= 64
            ? undefined
            : this.indexed[+a.indexed]
          : undefined;
    if (hex && a.tint) hex = tint(hex, +a.tint);
    return hex && `#${hex.toUpperCase()}`;
  }
  tinted(i: number, t = 0) {
    return `#${tint(this.colors[i] ?? '000000', t)}`;
  }
}

/** Rumus tint ECMA-376 18.3.1.15: hanya luminance di ruang HLS yang berubah. */
export function tint(hex: string, t: number): string {
  if (!t) return hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    dl = mx - mn;
  let l = (mx + mn) / 2,
    h = 0,
    s = 0;
  if (dl) {
    s = l < 0.5 ? dl / (mx + mn) : dl / (2 - mx - mn);
    h = mx === r ? (g - b) / dl + (g < b ? 6 : 0) : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4;
    h /= 6;
  }
  l = t < 0 ? l * (1 + t) : l * (1 - t) + t;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s,
    p = 2 * l - q;
  const f = (x: number) => {
    x = (x + 1) % 1;
    const v = !s ? l : x < 1 / 6 ? p + (q - p) * 6 * x : x < 1 / 2 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p;
    return Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return (f(h + 1 / 3) + f(h) + f(h - 1 / 3)).toUpperCase();
}

function mix(fg: string, bg: string, k: number): string {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i, 3 + i), 16);
  return `#${[0, 2, 4]
    .map((i) =>
      Math.round(p(fg, i) * k + p(bg, i) * (1 - k))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase()}`;
}
const PATTERN_DENSITY: Record<string, number> = { darkGray: 0.75, mediumGray: 0.5, lightGray: 0.25, gray125: 0.125, gray0625: 0.0625 };

export function fontStyle(n: XNode | undefined, th: Theme): IStyleBase {
  const s: IStyleBase = {};
  if (!n) return s;
  const on = (k: string) => {
    const c = child(n, k);
    return c ? bool(c.attrs.val, true) : false;
  };
  const name = child(n, 'name') ?? child(n, 'rFont');
  const scheme = child(n, 'scheme')?.attrs.val;
  if (name) s.ff = name.attrs.val;
  else if (scheme) s.ff = scheme === 'major' ? th.major : th.minor;
  const sz = child(n, 'sz');
  if (sz) s.fs = +sz.attrs.val!;
  if (on('b')) s.bl = 1;
  if (on('i')) s.it = 1;
  if (on('strike')) s.st = { s: 1 };
  const u = child(n, 'u');
  if (u && u.attrs.val !== 'none')
    s.ul = { s: 1, t: ({ double: 10, singleAccounting: 18, doubleAccounting: 19 } as Record<string, number>)[u.attrs.val ?? ''] ?? 12 };
  const c = th.color(child(n, 'color'));
  if (c) s.cl = { rgb: c };
  const v = child(n, 'vertAlign')?.attrs.val;
  if (v === 'superscript') s.va = 3;
  else if (v === 'subscript') s.va = 2;
  return s;
}

export function fillColor(n: XNode | undefined, th: Theme, dxf = false): string | undefined {
  const g = child(n, 'gradientFill');
  if (g) {
    const st = childrenOf(g, 'stop')
      .map((x) => th.color(child(x, 'color')))
      .filter((x): x is string => !!x);
    return st.length > 1 ? mix(st[0]!, st.at(-1)!, 0.5) : st[0];
  }
  const p = child(n, 'patternFill');
  if (!p) return undefined;
  const type = p.attrs.patternType,
    fg = th.color(child(p, 'fgColor')),
    bg = th.color(child(p, 'bgColor'));
  if (dxf) return type && type !== 'solid' && type !== 'none' ? (fg ?? bg) : (bg ?? fg);
  if (!type || type === 'none') return undefined;
  if (type === 'solid') return fg ?? '#000000';
  return mix(fg ?? '#000000', bg ?? '#FFFFFF', PATTERN_DENSITY[type] ?? 0.4);
}

export function borderStyle(n: XNode | undefined, th: Theme): IStyleBase['bd'] {
  if (!n) return undefined;
  const side = (k: string): IBorderStyleData | undefined => {
    const b = child(n, k);
    const s = BORDER[b?.attrs.style ?? ''];
    return s ? { s, cl: { rgb: th.color(child(b, 'color')) ?? '#000000' } } : undefined;
  };
  const d = side('diagonal');
  const bd = {
    t: side('top'),
    r: side('right') ?? side('end'),
    b: side('bottom'),
    l: side('left') ?? side('start'),
    tl_br: d && bool(n.attrs.diagonalDown) ? d : undefined,
    bl_tr: d && bool(n.attrs.diagonalUp) ? d : undefined,
  };
  const out = Object.fromEntries(Object.entries(bd).filter(([, v]) => v));
  return Object.keys(out).length ? out : undefined;
}

export interface Dxf {
  style: IStyleBase;
  numFmt?: string;
}
export interface StyleSheet {
  xfs: IStyleData[];
  dxfs: Dxf[];
  theme: Theme;
  normal: IStyleData;
  tableStyles: Map<string, Record<string, number>>;
  hasGradient: boolean;
}

export function readStyles(root: XNode | undefined, theme: Theme): StyleSheet {
  const idx = child(root, 'colors', 'indexedColors');
  if (idx) theme.indexed = INDEXED.map((c, i) => childrenOf(idx, 'rgbColor')[i]?.attrs.rgb?.slice(-6) ?? c);
  const numFmts: Record<string, string> = {};
  childrenOf(child(root, 'numFmts'), 'numFmt').forEach((n) => {
    numFmts[n.attrs.numFmtId!] = n.attrs.formatCode!;
  });
  const fonts = childrenOf(child(root, 'fonts'), 'font').map((f) => fontStyle(f, theme));
  const fills = childrenOf(child(root, 'fills'), 'fill');
  const fillColors = fills.map((f) => fillColor(f, theme));
  const borders = childrenOf(child(root, 'borders'), 'border').map((b) => borderStyle(b, theme));
  const base = childrenOf(child(root, 'cellStyleXfs'), 'xf');
  const build = (xf: XNode): IStyleData => {
    // Properti dari cellStyleXfs hanya berlaku kalau cellXfs tidak punya id-nya sendiri
    const parent = base[+(xf.attrs.xfId ?? -1)];
    const id = (k: string) => +(xf.attrs[k] ?? parent?.attrs[k] ?? 0);
    const s: IStyleData = { ...fonts[id('fontId')] };
    const bg = fillColors[id('fillId')];
    if (bg) s.bg = { rgb: bg };
    const bd = borders[id('borderId')];
    if (bd) s.bd = bd;
    const nf = id('numFmtId');
    const pat = numFmts[nf] ?? BUILTIN_FORMATS[nf];
    if (pat && pat !== 'General') s.n = { pattern: pat };
    const al = child(xf, 'alignment') ?? child(parent, 'alignment');
    s.vt = VALIGN[al?.attrs.vertical ?? 'bottom'] ?? 3;
    if (al) {
      const h = HALIGN[al.attrs.horizontal ?? ''];
      if (h) s.ht = h;
      if (bool(al.attrs.wrapText)) s.tb = 3;
      if (bool(al.attrs.shrinkToFit)) s.stf = 1;
      const rot = +(al.attrs.textRotation ?? 0);
      if (rot === 255) s.tr = { a: 0, v: 1 };
      else if (rot) s.tr = { a: rot > 90 ? rot - 90 : -rot };
      const ind = +(al.attrs.indent ?? 0);
      if (ind) {
        if (s.ht === 3) s.pd = { r: 2 + ind * 9 };
        else {
          s.ht ??= 1;
          s.pd = { l: 2 + ind * 9 };
        }
      }
      if (al.attrs.readingOrder === '2') s.td = 2;
    }
    return s;
  };
  const xfs = childrenOf(child(root, 'cellXfs'), 'xf').map(build);
  if (!xfs.length) xfs.push({ ff: theme.minor, fs: 11, vt: 3 });
  const dxfs = childrenOf(child(root, 'dxfs'), 'dxf').map((d): Dxf => {
    const st: IStyleBase = fontStyle(child(d, 'font'), theme);
    const bg = fillColor(child(d, 'fill'), theme, true);
    if (bg) st.bg = { rgb: bg };
    const bd = borderStyle(child(d, 'border'), theme);
    if (bd) st.bd = bd;
    const nf = child(d, 'numFmt')?.attrs.formatCode;
    return { style: st, ...(nf ? { numFmt: nf } : {}) };
  });
  const tableStyles = new Map(
    childrenOf(child(root, 'tableStyles'), 'tableStyle').map(
      (t) =>
        [
          t.attrs.name!,
          Object.fromEntries(childrenOf(t, 'tableStyleElement').map((e) => [e.attrs.type!, +(e.attrs.dxfId ?? -1)])),
        ] as const,
    ),
  );
  return {
    xfs,
    dxfs,
    theme,
    normal: base[0] ? build(base[0]) : xfs[0]!,
    tableStyles,
    hasGradient: fills.some((f) => child(f, 'gradientFill')),
  };
}
