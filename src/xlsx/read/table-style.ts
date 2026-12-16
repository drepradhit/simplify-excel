import type { IStyleBase } from '@univerjs/core';
import type { StyleSheet } from './styles';

type Region = 'wholeTable' | 'headerRow' | 'totalRow' | 'band1' | 'band2' | 'firstColumn' | 'lastColumn';
export type TableStyle = (p: {
  row: number;
  col: number;
  rows: number;
  cols: number;
  header: boolean;
  total: boolean;
  stripes: boolean;
  colStripes: boolean;
  firstCol: boolean;
  lastCol: boolean;
}) => IStyleBase;

const line = (rgb: string, s = 1) => ({ s, cl: { rgb } });

/** Gaya tabel bawaan Excel tidak disimpan di file, jadi disusun ulang dari pola keluarganya (Light 1-21, Medium 1-28, Dark 1-11). */
function builtin(
  name: string,
  ss: StyleSheet,
): {
  el: Partial<Record<Region, IStyleBase>>;
  outer?: IStyleBase['bd'];
  inner?: { h?: ReturnType<typeof line>; v?: ReturnType<typeof line> };
} | null {
  const m = /^TableStyle(Light|Medium|Dark)(\d+)$/.exec(name);
  if (!m) return null;
  const n = +m[2]! - 1,
    fam = m[1]!,
    k = n % 7,
    row = Math.floor(n / 7),
    t = ss.theme;
  const base = k === 0 ? 1 : 3 + k; // 0 = hitam, lalu aksen 1-6
  const c = t.tinted(base),
    white = t.tinted(0),
    black = t.tinted(1);
  const pale = k === 0 ? t.tinted(0, -0.15) : t.tinted(base, 0.8),
    mid = k === 0 ? t.tinted(0, -0.35) : t.tinted(base, 0.6),
    soft = k === 0 ? t.tinted(1, 0.35) : t.tinted(base, 0.4);
  const bold = (cl: string, bg?: string): IStyleBase => ({ bl: 1, cl: { rgb: cl }, ...(bg ? { bg: { rgb: bg } } : {}) });
  const dark = k === 0 ? black : t.tinted(base, -0.25);
  if (fam === 'Light') {
    if (row === 0)
      return {
        el: {
          wholeTable: { cl: { rgb: dark } },
          headerRow: { ...bold(dark), bd: { b: line(c) } },
          totalRow: { ...bold(dark), bd: { t: line(c) } },
          band1: { bg: { rgb: pale } },
          firstColumn: { bl: 1 },
          lastColumn: { bl: 1 },
        },
        outer: { t: line(c), b: line(c) },
      };
    if (row === 1)
      return {
        el: {
          headerRow: bold(white, c),
          totalRow: { bl: 1, bd: { t: line(c, 7) } },
          band1: { bd: { t: line(c) } },
          band2: { bd: { t: line(c) } },
          firstColumn: { bl: 1 },
          lastColumn: { bl: 1 },
        },
        outer: { t: line(c), b: line(c), l: line(c), r: line(c) },
      };
    return {
      el: {
        headerRow: { bl: 1, bd: { b: line(c, 8) } },
        totalRow: { bl: 1, bd: { t: line(c, 7) } },
        band1: { bg: { rgb: pale } },
        firstColumn: { bl: 1 },
        lastColumn: { bl: 1 },
      },
      outer: { t: line(c), b: line(c), l: line(c), r: line(c) },
      inner: { h: line(c), v: line(c) },
    };
  }
  if (fam === 'Medium') {
    if (row === 0)
      return {
        el: {
          headerRow: bold(white, c),
          totalRow: { bl: 1, bd: { t: line(c, 7) } },
          band1: { bg: { rgb: pale } },
          firstColumn: { bl: 1 },
          lastColumn: { bl: 1 },
        },
        outer: { t: line(soft), b: line(soft), l: line(soft), r: line(soft) },
        inner: { h: line(soft) },
      };
    if (row === 1)
      return {
        el: {
          wholeTable: { bg: { rgb: pale } },
          headerRow: { ...bold(white, c), bd: { b: line(white, 13) } },
          totalRow: { ...bold(white, c), bd: { t: line(white, 13) } },
          band1: { bg: { rgb: mid } },
          firstColumn: bold(white, c),
          lastColumn: bold(white, c),
        },
        inner: { h: line(white), v: line(white) },
      };
    if (row === 2)
      return {
        el: {
          headerRow: { ...bold(white, c), bd: { t: line(black, 8), b: line(black, 8) } },
          totalRow: { bl: 1, bd: { t: line(black, 7), b: line(black, 8) } },
          band1: { bg: { rgb: t.tinted(0, -0.15) } },
          firstColumn: bold(white, c),
          lastColumn: bold(white, c),
        },
        outer: { t: line(black, 8), b: line(black, 8) },
      };
    return {
      el: {
        wholeTable: { bg: { rgb: pale } },
        headerRow: { bl: 1 },
        totalRow: { bl: 1, bd: { t: line(c, 8) } },
        band1: { bg: { rgb: mid } },
        firstColumn: { bl: 1 },
        lastColumn: { bl: 1 },
      },
      outer: { t: line(soft), b: line(soft), l: line(soft), r: line(soft) },
      inner: { h: line(soft), v: line(soft) },
    };
  }
  if (row === 0) {
    const bg = k === 0 ? t.tinted(1, 0.45) : c,
      b1 = k === 0 ? t.tinted(1, 0.25) : t.tinted(base, -0.25);
    return {
      el: {
        wholeTable: { bg: { rgb: bg }, cl: { rgb: white } },
        headerRow: { ...bold(white, black), bd: { b: line(white, 8) } },
        totalRow: { ...bold(white, k === 0 ? t.tinted(1, 0.15) : t.tinted(base, -0.5)), bd: { t: line(white, 8) } },
        band1: { bg: { rgb: b1 } },
        firstColumn: { bl: 1 },
        lastColumn: { bl: 1 },
      },
    };
  }
  const pair = k === 0 ? [1, 1] : [2 + k * 2, 3 + k * 2];
  const p = k === 0 ? t.tinted(0, -0.15) : t.tinted(pair[0]!, 0.8),
    q = k === 0 ? t.tinted(0, -0.35) : t.tinted(pair[0]!, 0.6);
  return {
    el: {
      wholeTable: { bg: { rgb: p } },
      headerRow: { cl: { rgb: white }, bg: { rgb: t.tinted(pair[1]!) } },
      totalRow: { bl: 1, bd: { t: line(black, 7) } },
      band1: { bg: { rgb: q } },
      firstColumn: { bl: 1 },
      lastColumn: { bl: 1 },
    },
  };
}

export function tableStyle(name: string | undefined, ss: StyleSheet): TableStyle | null {
  if (!name) return null;
  const custom = ss.tableStyles.get(name);
  const def = custom
    ? {
        el: Object.fromEntries(
          Object.entries(custom).map(([k, i]) => [
            ({ firstRowStripe: 'band1', secondRowStripe: 'band2' } as Record<string, string>)[k] ?? k,
            ss.dxfs[i]?.style ?? {},
          ]),
        ) as Partial<Record<Region, IStyleBase>>,
        outer: undefined,
        inner: undefined,
      }
    : builtin(name, ss);
  if (!def) return null;
  return (p) => {
    const isH = p.header && p.row === 0,
      isT = p.total && p.row === p.rows - 1;
    const out: IStyleBase = {};
    const bd: NonNullable<IStyleBase['bd']> = {};
    const add = (s?: IStyleBase) => {
      if (!s) return;
      const { bd: b, ...rest } = s;
      Object.assign(out, rest);
      Object.assign(bd, b);
    };
    add(def.el.wholeTable);
    if (def.inner?.h && p.row > 0) bd.t = def.inner.h;
    if (def.inner?.v && p.col > 0) bd.l = def.inner.v;
    const o = def.outer;
    if (o) {
      if (p.row === 0 && o.t) bd.t = o.t;
      if (p.row === p.rows - 1 && o.b) bd.b = o.b;
      if (p.col === 0 && o.l) bd.l = o.l;
      if (p.col === p.cols - 1 && o.r) bd.r = o.r;
    }
    if (!isH && !isT) {
      const body = p.row - (p.header ? 1 : 0);
      if (p.stripes) add(body % 2 ? def.el.band2 : def.el.band1);
      else if (p.colStripes) add(p.col % 2 ? def.el.band2 : def.el.band1);
    }
    if (p.firstCol && p.col === 0) add(def.el.firstColumn);
    if (p.lastCol && p.col === p.cols - 1) add(def.el.lastColumn);
    if (isH) add(def.el.headerRow);
    if (isT) add(def.el.totalRow);
    if (Object.keys(bd).length) out.bd = bd;
    return out;
  };
}
