import type {
  ICellData,
  IDocumentData,
  IObjectMatrixPrimitiveType,
  IRange,
  IStyleBase,
  IStyleData,
  IWorkbookData,
  IWorksheetData,
} from '@univerjs/core';
import { bool, child, childrenOf, decodeExcelText, descendants, parseAttrs, parseXml, scanXml, type XNode } from '../xml';
import { a1, colIndex, parseRef, parseSqref, type Rect } from '../ref';
import { fromFileFormula, shiftFormula } from '../formula';
import { resolvePath, relsPath, textOf, type Parts } from './package';
import { chartSvg, placeholderSvg, shapeSvg, sparklineSvg } from './chart';
import { fontStyle, readStyles, Theme, type StyleSheet } from './styles';
import { tableStyle } from './table-style';

export interface Notice {
  element: string;
  sheet: string;
  where: string;
  detail: string;
}
export interface TableInfo {
  name: string;
  ref: Rect;
  header: boolean;
  total: boolean;
  columns: string[];
  buttons: boolean;
}
export interface SheetMeta {
  part: string;
  filter?: Rect;
  filtered?: number[];
  tables: TableInfo[];
  arrays: Rect[];
  protected: boolean;
}
export interface Converted {
  data: IWorkbookData;
  meta: Record<string, SheetMeta>;
  names: Record<string, string>;
  notices: Notice[];
  fonts: string[];
  date1904: boolean;
}

const toRange = (x: Rect): IRange => ({ startRow: x.r1, endRow: x.r2, startColumn: x.c1, endColumn: x.c2 });
const decoder = (b: Uint8Array) => {
  let s = '';
  for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  return btoa(s);
};
const DIGIT: [RegExp, number][] = [
  [/aptos narrow/i, 0.5],
  [/aptos/i, 0.56],
  [/calibri|carlito/i, 0.507],
  [/arial|helvetica|liberation sans/i, 0.556],
  [/times|cambria math|garamond/i, 0.5],
  [/cambria/i, 0.554],
  [/verdana/i, 0.636],
  [/tahoma/i, 0.546],
  [/segoe/i, 0.539],
  [/courier|consolas/i, 0.6],
];

/** Lebar digit terbesar dari font default; satuan lebar kolom Excel dihitung dari sini. */
export const maxDigitWidth = (font: string, pt: number) =>
  Math.max(1, Math.round(((DIGIT.find(([re]) => re.test(font))?.[1] ?? 0.53) * pt * 4) / 3));
export const colPixels = (width: number, mdw: number) => Math.trunc(((256 * width + Math.trunc(128 / mdw)) / 256) * mdw);
export const colWidthFromPixels = (px: number, mdw: number) => Math.trunc((px / mdw) * 256) / 256;
const rowPixels = (pt: number) => Math.round((pt * 4) / 3);

function rels(parts: Parts, part: string): Record<string, { type: string; target: string; external: boolean }> {
  const x = textOf(parts, relsPath(part));
  if (!x) return {};
  return Object.fromEntries(
    parseXml(x).children.map((r) => [
      r.attrs.Id!,
      {
        type: r.attrs.Type!.split('/').pop()!,
        target: r.attrs.TargetMode === 'External' ? r.attrs.Target! : resolvePath(part, r.attrs.Target!),
        external: r.attrs.TargetMode === 'External',
      },
    ]),
  );
}

function richDoc(runs: { text: string; style?: IStyleBase }[], link?: string): IDocumentData {
  let text = '';
  const textRuns = runs.map((r) => {
    const st = text.length;
    text += r.text.replace(/\r\n?|\n/g, '\r');
    return { st, ed: text.length, ts: r.style ?? {} };
  });
  const paragraphs = [...text].flatMap((c, i) => (c === '\r' ? [{ startIndex: i, paragraphId: `p${i}` }] : []));
  paragraphs.push({ startIndex: text.length, paragraphId: `p${text.length}` });
  return {
    id: 'd',
    documentStyle: {},
    body: {
      dataStream: `${text}\r\n`,
      textRuns,
      paragraphs,
      ...(link
        ? { customRanges: [{ startIndex: 0, endIndex: text.length - 1, rangeId: 'l', rangeType: 0, properties: { url: link } }] }
        : {}),
    },
  } as IDocumentData;
}

export function safeLink(url: string): string | null {
  return /^(https?:|mailto:)/i.test(url.trim()) ? url.trim() : null;
}

export interface ReadOptions {
  onProgress?: (done: number, total: number) => void;
}

export function convert(parts: Parts, opts: ReadOptions = {}): Converted {
  const rootRels = rels(parts, '');
  const wbPart = Object.values(rootRels).find((r) => r.type === 'officeDocument')?.target ?? 'xl/workbook.xml';
  const wbXml = textOf(parts, wbPart);
  if (!wbXml) throw new Error('workbook.xml tidak ada');
  const wb = parseXml(wbXml),
    wbRels = rels(parts, wbPart),
    byType = (t: string) => Object.values(wbRels).find((r) => r.type === t)?.target;
  const themeXml = textOf(parts, byType('theme') ?? ''),
    stylesXml = textOf(parts, byType('styles') ?? '');
  const ss = readStyles(stylesXml ? parseXml(stylesXml) : undefined, new Theme(themeXml ? parseXml(themeXml) : undefined));
  const date1904 = bool(child(wb, 'workbookPr')?.attrs.date1904);
  const notices: Notice[] = [];
  const fonts = new Set<string>();
  ss.xfs.forEach((x) => x.ff && fonts.add(x.ff));
  const strings = readStrings(textOf(parts, byType('sharedStrings') ?? ''), ss.theme);
  const mdw = maxDigitWidth(ss.normal.ff ?? 'Calibri', ss.normal.fs ?? 11);

  const styles: Record<string, IStyleData> = {};
  ss.xfs.forEach((x, i) => {
    styles[`x${i}`] = x;
  });
  const data: IWorkbookData = {
    id: 'book',
    name: 'book',
    appVersion: '1.6.3',
    locale: 'enUS' as IWorkbookData['locale'],
    styles,
    sheetOrder: [],
    sheets: {},
    ...(date1904 ? { dateSystem: 'date1904' as NonNullable<IWorkbookData['dateSystem']> } : {}),
  };
  const meta: Record<string, SheetMeta> = {};
  const names: Record<string, string> = {};
  const res = {
    cf: {} as Record<string, unknown[]>,
    dv: {} as Record<string, unknown[]>,
    note: {} as Record<string, Record<number, Record<number, unknown>>>,
    draw: {} as Record<string, { data: Record<string, unknown>; order: string[] }>,
  };
  const sheetNodes = childrenOf(child(wb, 'sheets'), 'sheet');
  const late: (() => void)[] = [];

  sheetNodes.forEach((s, si) => {
    const rel = wbRels[s.attrs['r:id'] ?? ''];
    const id = `s${s.attrs.sheetId ?? si + 1}`,
      name = s.attrs.name!;
    opts.onProgress?.(si, sheetNodes.length);
    if (!rel || rel.type !== 'worksheet') {
      notices.push({
        element: rel?.type === 'chartsheet' ? 'Sheet grafik' : 'Sheet jenis lama',
        sheet: name,
        where: '',
        detail: 'Tidak tampil di sini, tetap ada di file hasil.',
      });
      return;
    }
    const xml = textOf(parts, rel.target) ?? '<worksheet/>';
    const sRels = rels(parts, rel.target);
    // Bagian di luar sheetData kecil, jadi aman dibaca sebagai pohon
    const a = xml.search(/<(?:\w+:)?sheetData[\s>/]/),
      endTag = /<\/(?:\w+:)?sheetData>/.exec(xml);
    const selfClose = a >= 0 && !endTag;
    const head =
      a < 0 ? xml : xml.slice(0, a) + (selfClose ? xml.slice(xml.indexOf('>', a) + 1) : xml.slice(endTag!.index + endTag![0].length));
    const root = parseXml(head);
    const body = a < 0 || selfClose ? '' : xml.slice(a, endTag!.index + endTag![0].length);
    const fp = child(root, 'sheetFormatPr')?.attrs ?? {},
      sv = child(root, 'sheetViews', 'sheetView'),
      pr = child(root, 'sheetPr');
    const normalFs = ss.normal.fs ?? 11;
    const defH = fp.defaultRowHeight ? rowPixels(+fp.defaultRowHeight) : 20;
    const defW = fp.defaultColWidth
      ? colPixels(+fp.defaultColWidth, mdw)
      : Math.ceil((+(fp.baseColWidth ?? 8) * mdw + 2 * Math.ceil(mdw / 4) + 1) / 8) * 8;
    const columnData: Record<number, { w?: number; hd?: 1; s?: string }> = {};
    let maxC = 0,
      maxR = 0;
    for (const c of childrenOf(child(root, 'cols'), 'col')) {
      const lo = +c.attrs.min! - 1,
        hi = +c.attrs.max! - 1;
      for (let i = lo; i <= Math.min(hi, lo + 1023, 16383); i++)
        columnData[i] = {
          ...(c.attrs.width ? { w: colPixels(+c.attrs.width, mdw) } : {}),
          ...(bool(c.attrs.hidden) ? { hd: 1 } : {}),
          ...(c.attrs.style && c.attrs.style !== '0' ? { s: `x${c.attrs.style}` } : {}),
        };
      if (hi < 200) maxC = Math.max(maxC, hi);
    }
    const sm: SheetMeta = { part: rel.target, tables: [], arrays: [], protected: bool(child(root, 'sheetProtection')?.attrs.sheet) };
    meta[id] = sm;

    const links = new Map<string, string>();
    for (const h of childrenOf(child(root, 'hyperlinks'), 'hyperlink')) {
      const t = h.attrs['r:id'] ? safeLink(sRels[h.attrs['r:id']]?.target ?? '') : h.attrs.location ? `#${h.attrs.location}` : null;
      const url = h.attrs['r:id'] && sRels[h.attrs['r:id']]?.target.startsWith('#') ? sRels[h.attrs['r:id']]!.target : t;
      if (url) {
        const r = parseRef(h.attrs.ref!);
        if ((r.r2 - r.r1 + 1) * (r.c2 - r.c1 + 1) < 1000)
          for (let y = r.r1; y <= r.r2; y++) for (let x = r.c1; x <= r.c2; x++) links.set(a1(y, x), url);
      }
    }

    const cellData: IObjectMatrixPrimitiveType<ICellData> = {};
    const rowData: Record<number, { h?: number; hd?: 1; s?: string; ia?: 0 | 1 }> = {};
    const shared = new Map<string, { f: string; r: number; c: number }>();
    readCells(body, {
      row(r, at) {
        const o: (typeof rowData)[number] = {};
        if (at.ht) {
          o.h = rowPixels(+at.ht);
          o.ia = 0;
        }
        if (bool(at.hidden)) o.hd = 1;
        if (at.s && bool(at.customFormat)) o.s = `x${at.s}`;
        if (Object.keys(o).length) rowData[r] = o;
        maxR = Math.max(maxR, r);
      },
      cell(r, c, at, f, fa, v, is) {
        const out: ICellData = {};
        const t = at.t ?? 'n';
        const xf = ss.xfs[+(at.s ?? 0)];
        if (at.s !== undefined && at.s !== '0') out.s = `x${at.s}`;
        else if (xf) out.s = 'x0';
        let rich: { text: string; style?: IStyleBase }[] | undefined;
        if (t === 's') {
          const x = strings[+(v ?? -1)];
          if (x) {
            out.v = x.text;
            out.t = 1;
            rich = x.rich;
          }
        } else if (t === 'inlineStr') {
          const x = is && stringItem(is, ss.theme);
          if (x) {
            out.v = x.text;
            out.t = 1;
            rich = x.rich;
          }
        } else if (v !== undefined) {
          if (t === 'b') {
            out.v = v === '1' ? 1 : 0;
            out.t = 3;
          } else if (t === 'str' || t === 'e') {
            out.v = decodeExcelText(v);
            out.t = 1;
          } else if (t === 'd') {
            out.v = Date.parse(`${v}${/T/.test(v) ? 'Z' : ''}`) / 864e5 + (date1904 ? 24107 : 25569);
            out.t = 2;
          } else if (v !== '') {
            out.v = +v;
            out.t = 2;
          }
        }
        if (f !== undefined || fa.t === 'shared') {
          let formula = f ? fromFileFormula(f) : '';
          if (fa.t === 'shared') {
            if (f && fa.si !== undefined) shared.set(fa.si, { f: formula, r, c });
            else {
              const m = shared.get(fa.si ?? '');
              if (m) formula = shiftFormula(m.f, r - m.r, c - m.c);
            }
          }
          if (fa.t === 'array' && fa.ref) {
            sm.arrays.push(parseRef(fa.ref));
            if (fa.ref !== a1(r, c) && fa.ref !== `${a1(r, c)}:${a1(r, c)}`) {
              out.custom = { arrayRef: fa.ref };
            }
          }
          if (formula && fa.t !== 'dataTable') out.f = `=${formula}`;
        }
        // Excel menengahkan nilai error kalau perataannya tidak diatur
        if (t === 'e' && !xf?.ht) {
          const k = `${out.s}e`;
          styles[k] ??= { ...xf, ht: 2 };
          out.s = k;
        }
        const shown = out.t === 1 && xf?.n ? textSection(xf.n.pattern, String(out.v)) : null;
        if (shown !== null) out.custom = { ...out.custom, shown };
        const link = links.get(a1(r, c));
        if (rich || link) {
          const base = xf ?? {};
          const plain: IStyleBase = {
            ff: base.ff,
            fs: base.fs,
            cl: base.cl,
            bl: base.bl,
            it: base.it,
            ul: base.ul,
            st: base.st,
          } as IStyleBase;
          const runs = (rich ?? [{ text: String(out.v ?? '') }]).map((x) => ({ text: x.text, style: { ...plain, ...x.style } }));
          if (!out.f && runs.some((x) => x.text)) out.p = richDoc(runs, link);
          rich?.forEach((x) => x.style?.ff && fonts.add(x.style.ff));
        }
        (cellData[r] ??= {})[c] = out;
        maxR = Math.max(maxR, r);
        maxC = Math.max(maxC, c);
      },
    });

    // Tabel: gaya bawaan Excel ditindih di atas gaya sel
    const overlays = new Map<string, string>();
    for (const tp of childrenOf(child(root, 'tableParts'), 'tablePart')) {
      const x = textOf(parts, sRels[tp.attrs['r:id'] ?? '']?.target ?? '');
      if (!x) continue;
      const t = parseXml(x),
        ref = parseRef(t.attrs.ref!),
        st = child(t, 'tableStyleInfo')?.attrs ?? {};
      const info: TableInfo = {
        name: t.attrs.displayName ?? t.attrs.name!,
        ref,
        header: t.attrs.headerRowCount !== '0',
        total: +(t.attrs.totalsRowCount ?? 0) > 0,
        columns: childrenOf(child(t, 'tableColumns'), 'tableColumn').map((c) => decodeExcelText(c.attrs.name!)),
        buttons: !!child(t, 'autoFilter'),
      };
      sm.tables.push(info);
      const paint = tableStyle(st.name, ss);
      if (!paint) {
        if (st.name && st.name !== 'None')
          notices.push({ element: `Gaya tabel ${st.name}`, sheet: name, where: t.attrs.ref!, detail: 'Warna tabelnya tidak tampil.' });
        continue;
      }
      for (let r = ref.r1; r <= ref.r2; r++)
        for (let c = ref.c1; c <= ref.c2; c++) {
          const over = paint({
            row: r - ref.r1,
            col: c - ref.c1,
            rows: ref.r2 - ref.r1 + 1,
            cols: ref.c2 - ref.c1 + 1,
            header: info.header,
            total: info.total,
            stripes: bool(st.showRowStripes),
            colStripes: bool(st.showColumnStripes),
            firstCol: bool(st.showFirstColumn),
            lastCol: bool(st.showLastColumn),
          });
          const cell = ((cellData[r] ??= {})[c] ??= { s: 'x0' });
          const baseId = String(cell.s ?? 'x0'),
            k = `${baseId}|${JSON.stringify(over)}`;
          let sid = overlays.get(k);
          if (!sid) {
            sid = `${baseId}t${Object.keys(styles).length}`;
            overlays.set(k, sid);
            const base = styles[baseId] ?? {},
              def = styles.x0!;
            const own = Object.fromEntries(
              Object.entries(base).filter(([key, v]) => JSON.stringify(v) !== JSON.stringify(def[key as keyof IStyleData])),
            );
            styles[sid] = { ...def, ...over, ...own, ...(over.bd || base.bd ? { bd: { ...over.bd, ...base.bd } } : {}) };
          }
          cell.s = sid;
        }
      maxR = Math.max(maxR, ref.r2);
      maxC = Math.max(maxC, ref.c2);
    }
    const af = child(root, 'autoFilter');
    if (af?.attrs.ref) sm.filter = parseRef(af.attrs.ref);
    // Tombol filter digambar sebagai bagian sel lewat custom.fb supaya tidak jadi kontrol yang tidak ikut ke file hasil
    for (const r of [...(sm.filter ? [sm.filter] : []), ...sm.tables.filter((t) => t.header && t.buttons).map((t) => t.ref)])
      for (let c = r.c1; c <= r.c2; c++) {
        const cell = ((cellData[r.r1] ??= {})[c] ??= {});
        cell.custom = { ...cell.custom, fb: 1 };
      }

    const merges = childrenOf(child(root, 'mergeCells'), 'mergeCell').map((m) => toRange(parseRef(m.attrs.ref!)));
    merges.forEach((m) => {
      maxR = Math.max(maxR, m.endRow);
      maxC = Math.max(maxC, m.endColumn);
    });
    autoHeights(cellData, rowData, styles, columnData, defW, defH, normalFs, merges);
    const pane = child(sv, 'pane');
    const frozen = pane && /frozen/i.test(pane.attrs.state ?? '');
    const xs = frozen ? +(pane.attrs.xSplit ?? 0) : 0,
      ys = frozen ? +(pane.attrs.ySplit ?? 0) : 0;
    const zoom = +(sv?.attrs.zoomScale ?? 100) / 100;
    if (bool(sv?.attrs.showFormulas))
      notices.push({ element: 'Mode tampilkan rumus', sheet: name, where: '', detail: 'Di sini yang tampil hasil rumusnya.' });
    data.sheetOrder.push(id);
    const ws: Partial<IWorksheetData> = {
      id,
      name,
      tabColor: ss.theme.color(child(pr, 'tabColor')) ?? '',
      hidden: s.attrs.state === 'veryHidden' ? 2 : s.attrs.state === 'hidden' ? 1 : 0,
      rowCount: Math.max(100, maxR + 30),
      columnCount: Math.max(26, maxC + 8),
      zoomRatio: zoom,
      defaultColumnWidth: defW,
      defaultRowHeight: defH,
      gridlinesColor: '#D9D9D9',
      showGridlines: bool(sv?.attrs.showGridLines, true) ? 1 : 0,
      rightToLeft: bool(sv?.attrs.rightToLeft) ? 1 : 0,
      mergeData: merges,
      cellData,
      rowData: rowData as IWorksheetData['rowData'],
      columnData: columnData as IWorksheetData['columnData'],
      freeze:
        xs || ys
          ? { xSplit: xs, ySplit: ys, startColumn: xs || -1, startRow: ys || -1 }
          : { xSplit: 0, ySplit: 0, startColumn: -1, startRow: -1 },
      defaultStyle: { ff: ss.normal.ff, fs: ss.normal.fs, vt: 3 } as IStyleData,
    };
    data.sheets[id] = ws;
    res.cf[id] = readCF(root, ss, name, notices);
    res.dv[id] = readDV(root);

    const ext = descendants(child(root, 'extLst'), 'sparkline');
    const geo = geometry(ws);
    const noteRel = Object.values(sRels).find((r) => r.type === 'comments');
    if (noteRel) {
      const c = textOf(parts, noteRel.target);
      if (c)
        for (const n of descendants(parseXml(c), 'comment')) {
          const r = parseRef(n.attrs.ref!);
          ((res.note[id] ??= {})[r.r1] ??= {})[r.c1] = {
            id: `n${n.attrs.ref}`,
            row: r.r1,
            col: r.c1,
            width: 180,
            height: 90,
            note: decodeExcelText(
              descendants(child(n, 'text'), 't')
                .map((t) => t.text)
                .join(''),
            ),
          };
        }
    }
    if (Object.values(sRels).some((r) => r.type === 'pivotTable'))
      notices.push({
        element: 'Tabel pivot',
        sheet: name,
        where: '',
        detail: 'Yang tampil nilai terakhirnya. Pivotnya sendiri tetap ada di file hasil.',
      });
    if (child(root, 'legacyDrawing') && Object.values(sRels).some((r) => r.type === 'ctrlProp'))
      notices.push({ element: 'Kontrol formulir', sheet: name, where: '', detail: 'Tidak tampil di sini, tetap ada di file hasil.' });
    if (child(root, 'oleObjects'))
      notices.push({ element: 'Objek OLE', sheet: name, where: '', detail: 'Tidak tampil di sini, tetap ada di file hasil.' });

    late.push(() => {
      const draw = (res.draw[id] = { data: {} as Record<string, unknown>, order: [] as string[] });
      const add = (src: string, box: { left: number; top: number; width: number; height: number }) => {
        const did = `${id}d${draw.order.length}`;
        const p = geo.at(box);
        draw.order.push(did);
        draw.data[did] = {
          unitId: 'book',
          subUnitId: id,
          drawingId: did,
          drawingType: 0,
          imageSourceType: 'BASE64',
          source: src,
          transform: { ...box, angle: 0, flipX: false, flipY: false, skewX: 0, skewY: 0 },
          sheetTransform: p,
          axisAlignSheetTransform: p,
          anchorType: '1',
          selectable: false,
          allowTransform: false,
          locks: { noSelect: true, noMove: true, noResize: true },
        };
      };
      const uri = (svgText: string) => `data:image/svg+xml;base64,${decoder(new TextEncoder().encode(svgText))}`;
      const lookup = (ref: string) => lookupRef(ref, data, id);
      for (const g of descendants(child(root, 'extLst'), 'sparklineGroup'))
        for (const sp of descendants(g, 'sparkline')) {
          const at = parseRef(child(sp, 'sqref')?.text ?? 'A1'),
            b = geo.cell(at.r1, at.c1);
          if (b.width < 8 || b.height < 6) continue;
          const vals = lookup(child(sp, 'f')?.text ?? '').map((v) => (typeof v === 'number' ? v : null));
          add(
            uri(
              sparklineSvg(
                vals,
                g.attrs.type ?? 'line',
                b.width,
                b.height,
                ss.theme.color(child(g, 'colorSeries')) ?? '#376092',
                ss.theme.color(child(g, 'colorNegative')) ?? '#D00000',
              ),
            ),
            b,
          );
        }
      const dr = child(root, 'drawing')?.attrs['r:id'];
      const dp = dr && sRels[dr]?.target;
      const dx = dp && textOf(parts, dp);
      if (!dx) return;
      const dRels = rels(parts, dp);
      for (const an of parseXml(dx).children) {
        const pos = (n: XNode | undefined) => ({
          c: +(child(n, 'col')?.text ?? 0),
          r: +(child(n, 'row')?.text ?? 0),
          x: +(child(n, 'colOff')?.text ?? 0) / 9525,
          y: +(child(n, 'rowOff')?.text ?? 0) / 9525,
        });
        const from = pos(child(an, 'from')),
          o =
            an.name === 'absoluteAnchor'
              ? { left: +(child(an, 'pos')?.attrs.x ?? 0) / 9525, top: +(child(an, 'pos')?.attrs.y ?? 0) / 9525 }
              : geo.point(from.r, from.c, from.x, from.y);
        let width: number, height: number;
        const to = child(an, 'to');
        if (to) {
          const p = pos(to),
            e = geo.point(p.r, p.c, p.x, p.y);
          width = e.left - o.left;
          height = e.top - o.top;
        } else {
          const e = child(an, 'ext')?.attrs;
          width = +(e?.cx ?? 0) / 9525;
          height = +(e?.cy ?? 0) / 9525;
        }
        if (width < 1 || height < 1) continue;
        const box = { left: o.left, top: o.top, width: Math.round(width), height: Math.round(height) };
        const where = a1(from.r, from.c);
        const miss = (label: string) => {
          add(uri(placeholderSvg(box.width, box.height, label)), box);
          notices.push({ element: label, sheet: name, where, detail: 'Diganti kotak penanda, tetap ada di file hasil.' });
        };
        const alt = child(an, 'AlternateContent');
        const inner = alt ? (child(alt, 'Choice') ?? an) : an;
        const pic = child(inner, 'pic'),
          gf = child(inner, 'graphicFrame'),
          shp = child(inner, 'sp') ?? child(inner, 'cxnSp');
        if (pic) {
          const bl = child(pic, 'blipFill', 'blip');
          const t = dRels[bl?.attrs['r:embed'] ?? ''] ?? Object.values(dRels).find((_, i) => Object.keys(dRels)[i] === bl?.attrs.embed);
          const bytes = t && !t.external ? parts[t.target] : undefined;
          const ext2 = t?.target.split('.').pop()!.toLowerCase() ?? '';
          const mime = (
            { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', gif: 'gif', bmp: 'bmp', svg: 'svg+xml', webp: 'webp' } as Record<string, string>
          )[ext2];
          if (bytes && mime) {
            add(`data:image/${mime};base64,${decoder(bytes)}`, box);
            if (child(pic, 'blipFill', 'srcRect') && Object.keys(child(pic, 'blipFill', 'srcRect')!.attrs).length)
              notices.push({ element: 'Gambar yang dipotong', sheet: name, where, detail: 'Di sini tampil tanpa potongan.' });
          } else miss(`Gambar ${ext2 ? ext2.toUpperCase() : 'tertaut'}`);
        } else if (gf) {
          const cr = descendants(gf, 'chart')[0]?.attrs['r:id'];
          const cx = cr && dRels[cr] && textOf(parts, dRels[cr].target);
          if (cx) {
            const s3 = chartSvg(parseXml(cx), box.width, box.height, ss.theme, lookup);
            if (s3) {
              add(uri(s3), box);
              notices.push({
                element: 'Grafik',
                sheet: name,
                where,
                detail: 'Digambar ulang dari datanya. Font dan jarak bisa sedikit berbeda.',
              });
            } else miss(/3D/.test(cx) ? 'Grafik 3D' : 'Grafik');
          } else
            miss(
              descendants(gf, 'relIds').length ? 'SmartArt' : /slicer/i.test(JSON.stringify(gf.children)) ? 'Slicer' : 'Grafik jenis baru',
            );
        } else if (shp) {
          const s4 = shapeSvg(shp, box.width, box.height, ss.theme);
          if (s4) add(uri(s4), box);
          else miss(child(shp, 'txBody', 'bodyPr', 'prstTxWarp') ? 'WordArt' : 'Bentuk');
        } else if (child(inner, 'grpSp')) miss('Grup bentuk');
        else if (alt) miss(/slicer/i.test(JSON.stringify(alt.children[0]?.attrs)) ? 'Slicer' : 'Objek');
      }
    });
    void ext;
  });
  late.forEach((f) => f());
  for (const d of childrenOf(child(wb, 'definedNames'), 'definedName'))
    if (!d.attrs.name!.startsWith('_xlnm') && d.attrs.localSheetId === undefined) names[d.attrs.name!] = fromFileFormula(d.text);
  if (ss.hasGradient)
    notices.push({ element: 'Warna latar bergradasi', sheet: '', where: '', detail: 'Tampil sebagai satu warna tengah.' });
  if (!data.sheetOrder.length) throw new Error('tidak ada sheet');
  const nm = Object.fromEntries(
    Object.entries(names)
      .filter(([, v]) => /!/.test(v) || /^[\d.]+$/.test(v))
      .map(([k, v], i) => [`dn${i}`, { id: `dn${i}`, name: k, formulaOrRefString: v, localSheetId: 'AllDefaultWorkbook' }]),
  );
  data.resources = [
    { name: 'SHEET_CONDITIONAL_FORMATTING_PLUGIN', data: JSON.stringify(res.cf) },
    { name: 'SHEET_DATA_VALIDATION_PLUGIN', data: JSON.stringify(res.dv) },
    { name: 'SHEET_NOTE_PLUGIN', data: JSON.stringify(res.note) },
    { name: 'SHEET_DRAWING_PLUGIN', data: JSON.stringify(res.draw) },
    { name: 'SHEET_DEFINED_NAME_PLUGIN', data: JSON.stringify(nm) },
  ];
  opts.onProgress?.(sheetNodes.length, sheetNodes.length);
  return { data, meta, names, notices, fonts: [...fonts], date1904 };
}

/** Bagian teks pada format angka, misalnya "<"@">". Mesin format Univer hanya mengurus angka. */
function textSection(pattern: string, v: string): string | null {
  const parts = pattern.match(/(?:"[^"]*"|\\.|[^;])+/g) ?? [];
  const p = parts.length >= 4 ? parts[3]! : parts.length === 1 && pattern.includes('@') ? parts[0]! : null;
  if (!p || p.trim() === '@' || /^_.@_.$/.test(p.trim())) return null;
  return p
    .replace(/\[[^\]]*\]/g, '')
    .replace(/"([^"]*)"|\\(.)|_.|\*.|@/g, (m, q?: string, e?: string) => (m === '@' ? v : (q ?? e ?? (m[0] === '_' ? ' ' : ''))));
}

interface Str {
  text: string;
  rich?: { text: string; style?: IStyleBase }[];
}
function stringItem(si: XNode, th: Theme): Str {
  const rs = childrenOf(si, 'r');
  if (!rs.length) return { text: decodeExcelText(child(si, 't')?.text ?? '') };
  const rich = rs.map((r) => ({ text: decodeExcelText(child(r, 't')?.text ?? ''), style: fontStyle(child(r, 'rPr'), th) }));
  return { text: rich.map((r) => r.text).join(''), rich };
}
function readStrings(xml: string | undefined, th: Theme): Str[] {
  if (!xml) return [];
  const out: Str[] = [];
  const re = /<(?:\w+:)?si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g;
  for (let m; (m = re.exec(xml));) out.push(stringItem(parseXml(`<si>${m[1] ?? ''}</si>`), th));
  return out;
}

interface CellSink {
  row(r: number, attrs: Record<string, string>): void;
  cell(
    r: number,
    c: number,
    attrs: Record<string, string>,
    f: string | undefined,
    fa: Record<string, string>,
    v: string | undefined,
    is: XNode | undefined,
  ): void;
}
function readCells(body: string, sink: CellSink): void {
  let r = -1,
    c = -1,
    at: Record<string, string> = {},
    f: string | undefined,
    fa: Record<string, string> = {},
    v: string | undefined,
    mode = '',
    isFrom: XNode | undefined;
  const stack: XNode[] = [];
  scanXml(body, {
    open(n, a) {
      if (stack.length) {
        const x: XNode = { name: n, attrs: parseAttrs(a), children: [], text: '' };
        stack.at(-1)!.children.push(x);
        stack.push(x);
        return;
      }
      if (n === 'row') {
        const p = parseAttrs(a);
        r = p.r ? +p.r - 1 : r + 1;
        c = -1;
        sink.row(r, p);
      } else if (n === 'c') {
        at = parseAttrs(a);
        c = at.r ? colIndex(at.r.replace(/\d+$/, '')) : c + 1;
        f = v = undefined;
        fa = {};
        isFrom = undefined;
      } else if (n === 'f') {
        mode = 'f';
        fa = parseAttrs(a);
        f = undefined;
      } else if (n === 'v') {
        mode = 'v';
        v = '';
      } else if (n === 'is') {
        isFrom = { name: 'is', attrs: {}, children: [], text: '' };
        stack.push(isFrom);
      }
    },
    close(n) {
      if (stack.length) {
        stack.pop();
        return;
      }
      if (n === 'c') sink.cell(r, c, at, f, fa, v, isFrom);
      else if (n === 'f' || n === 'v') mode = '';
    },
    text(t) {
      if (stack.length) stack.at(-1)!.text += t;
      else if (mode === 'f') f = (f ?? '') + t;
      else if (mode === 'v') v += t;
    },
  });
}

/** Excel menghitung sendiri tinggi baris yang tidak disimpan di file. Di sini diperkirakan dari font terbesar dan teks yang membungkus. */
function autoHeights(
  cells: IObjectMatrixPrimitiveType<ICellData>,
  rows: Record<number, { h?: number; ia?: 0 | 1 }>,
  styles: Record<string, IStyleData>,
  cols: Record<number, { w?: number }>,
  defW: number,
  defH: number,
  normalFs: number,
  merges: IRange[],
): void {
  const merged = new Set(merges.map((m) => `${m.startRow},${m.startColumn}`));
  const big = new Set(
    Object.entries(styles)
      .filter(([, s]) => (s.fs ?? 0) > normalFs || s.tb === 3)
      .map(([k]) => k),
  );
  for (const [rk, row] of Object.entries(cells)) {
    const r = +rk;
    if (rows[r]?.h || !row) continue;
    let h = defH;
    for (const ck in row) {
      const cell = row[ck as unknown as number]!;
      let fs = normalFs,
        wrap = false;
      if (cell.p) for (const t of cell.p.body?.textRuns ?? []) fs = Math.max(fs, t.ts?.fs ?? 0);
      if (big.has(String(cell.s))) {
        const s = styles[String(cell.s)]!;
        fs = Math.max(fs, s.fs ?? 0);
        wrap = s.tb === 3;
      }
      if (cell.v === undefined && !cell.p) continue;
      const lh = Math.round(((fs * 4) / 3) * 1.22 + 2);
      let n = 1;
      if (wrap && typeof cell.v === 'string' && !merged.has(`${rk},${ck}`)) {
        const max = Math.max(1, ((cols[+ck]?.w ?? defW) - 6) / (fs * 0.68));
        n = cell.v.split('\n').reduce((a: number, l: string) => a + Math.max(1, wrapLines(l, max)), 0);
      }
      if (fs > normalFs || n > 1) h = Math.max(h, n * lh);
    }
    if (h > defH) rows[r] = { ...rows[r], h };
  }
}
function wrapLines(s: string, max: number): number {
  let n = 1,
    len = 0;
  for (const w of s.split(' ')) {
    if (len && len + w.length + 1 > max) {
      n++;
      len = w.length;
    } else len += w.length + (len ? 1 : 0);
    while (len > max) {
      n++;
      len -= max;
    }
  }
  return n;
}

function geometry(ws: Partial<IWorksheetData>) {
  const cw = (c: number) => {
      const d = ws.columnData?.[c];
      return d?.hd ? 0 : (d?.w ?? ws.defaultColumnWidth!);
    },
    rh = (r: number) => {
      const d = ws.rowData?.[r];
      return d?.hd ? 0 : (d?.h ?? ws.defaultRowHeight!);
    };
  const left = (c: number) => {
      let x = 0;
      for (let i = 0; i < c; i++) x += cw(i);
      return x;
    },
    top = (r: number) => {
      let y = 0;
      for (let i = 0; i < r; i++) y += rh(i);
      return y;
    };
  const find = (v: number, size: (i: number) => number) => {
    let i = 0;
    while (v >= size(i) && i < 1e5) v -= size(i++);
    return [i, v] as const;
  };
  return {
    point: (r: number, c: number, x: number, y: number) => ({ left: left(c) + Math.min(x, cw(c)), top: top(r) + Math.min(y, rh(r)) }),
    cell: (r: number, c: number) => ({ left: left(c), top: top(r), width: cw(c), height: rh(r) }),
    at: (b: { left: number; top: number; width: number; height: number }) => {
      const p = (x: number, y: number) => {
        const [column, columnOffset] = find(x, cw),
          [row, rowOffset] = find(y, rh);
        return { column, columnOffset, row, rowOffset };
      };
      return { from: p(b.left, b.top), to: p(b.left + b.width, b.top + b.height) };
    },
  };
}

function lookupRef(ref: string, data: IWorkbookData, home: string): (string | number | null)[] {
  return ref
    .replace(/^\(|\)$/g, '')
    .split(',')
    .flatMap((part) => {
      const m = /^(?:'((?:[^']|'')+)'|([^!]+))!(.+)$/.exec(part);
      const name = m ? (m[1]?.replace(/''/g, "'") ?? m[2]) : undefined;
      const ws = name ? Object.values(data.sheets).find((s) => s.name === name) : data.sheets[home];
      const r = /^[$A-Z\d:]+$/i.test(m ? m[3]! : part) ? parseRef(m ? m[3]! : part) : null;
      if (!ws || !r) return [];
      const out: (string | number | null)[] = [];
      for (let y = r.r1; y <= Math.min(r.r2, ws.rowCount!); y++)
        for (let x = r.c1; x <= Math.min(r.c2, ws.columnCount!); x++) {
          const v = ws.cellData?.[y]?.[x]?.v;
          out.push(typeof v === 'number' || typeof v === 'string' ? v : null);
        }
      return out;
    });
}

const CF_OP: Record<string, string> = {
  greaterThan: '>',
  greaterThanOrEqual: '>=',
  lessThan: '<',
  lessThanOrEqual: '<=',
  equal: '=',
  notEqual: '<>',
};
function readCF(root: XNode, ss: StyleSheet, sheet: string, notices: Notice[]): unknown[] {
  const out: { p: number; rule: unknown }[] = [];
  const bars = new Map(descendants(child(root, 'extLst'), 'cfRule').map((r) => [r.attrs.id, r]));
  let n = 0;
  const val = (c: XNode, f?: string) => {
    const t = c.attrs.type ?? 'num',
      v = f ?? c.attrs.val ?? child(c, 'f')?.text;
    const type = ({ autoMin: 'min', autoMax: 'max' } as Record<string, string>)[t] ?? t;
    return type === 'min' || type === 'max'
      ? { type }
      : type === 'formula'
        ? { type, value: `=${v}` }
        : { type, value: Number.isNaN(+(v ?? 0)) ? `=${v}` : +(v ?? 0), ...(Number.isNaN(+(v ?? 0)) ? { type: 'formula' } : {}) };
  };
  for (const cf of childrenOf(root, 'conditionalFormatting')) {
    const ranges = parseSqref(cf.attrs.sqref).map(toRange);
    if (!ranges.length) continue;
    const first = a1(ranges[0]!.startRow, ranges[0]!.startColumn);
    for (const r of childrenOf(cf, 'cfRule')) {
      const t = r.attrs.type!,
        f = childrenOf(r, 'formula').map((x) => fromFileFormula(x.text)),
        style = { ...ss.dxfs[+(r.attrs.dxfId ?? -1)]?.style };
      delete style.ff;
      delete style.fs;
      const hl = (o: object) => ({ type: 'highlightCell', style, ...o });
      const formula = (x: string) => hl({ subType: 'formula', value: `=${x}` });
      let rule: object | null = null;
      if (t === 'cellIs') {
        const op = r.attrs.operator!,
          isNum = f.every((x) => x.trim() !== '' && !Number.isNaN(+x));
        if (/etween/.test(op))
          rule = isNum
            ? hl({ subType: 'number', operator: op, value: f.map(Number) })
            : formula(op === 'between' ? `AND(${first}>=${f[0]},${first}<=${f[1]})` : `OR(${first}<${f[0]},${first}>${f[1]})`);
        else if (CF_OP[op]) rule = isNum ? hl({ subType: 'number', operator: op, value: +f[0]! }) : formula(`${first}${CF_OP[op]}${f[0]}`);
      } else if (t === 'expression' && f[0]) rule = formula(f[0]);
      else if (/^(containsText|notContainsText|beginsWith|endsWith)$/.test(t) && f[0]) rule = formula(f[0]);
      else if (/^(containsText|notContainsText|beginsWith|endsWith)$/.test(t))
        rule = hl({ subType: 'text', operator: t, value: r.attrs.text ?? '' });
      else if (/^(not)?containsBlanks$|^notContainsBlanks$/.test(t)) rule = hl({ subType: 'text', operator: t });
      else if (/ontainsErrors$/.test(t)) rule = hl({ subType: 'text', operator: t });
      else if (t === 'duplicateValues' || t === 'uniqueValues') rule = hl({ subType: t });
      else if (t === 'top10')
        rule = hl({ subType: 'rank', isBottom: bool(r.attrs.bottom), isPercent: bool(r.attrs.percent), value: +(r.attrs.rank ?? 10) });
      else if (t === 'aboveAverage' && !r.attrs.stdDev)
        rule = hl({
          subType: 'average',
          operator: `${bool(r.attrs.aboveAverage, true) ? 'greaterThan' : 'lessThan'}${bool(r.attrs.equalAverage) ? 'OrEqual' : ''}`,
        });
      else if (t === 'timePeriod') rule = hl({ subType: 'timePeriod', operator: r.attrs.timePeriod });
      else if (t === 'colorScale') {
        const cs = child(r, 'colorScale'),
          cols = childrenOf(cs, 'color');
        rule = {
          type: 'colorScale',
          config: childrenOf(cs, 'cfvo').map((c, i) => ({ index: i, color: ss.theme.color(cols[i]) ?? '#FFFFFF', value: val(c) })),
        };
      } else if (t === 'dataBar') {
        const db = child(r, 'dataBar');
        const x = descendants(child(r, 'extLst'), 'id')[0]?.text;
        const x14 = child(bars.get(x), 'dataBar');
        const v = childrenOf(x14 && childrenOf(x14, 'cfvo').length ? x14 : db, 'cfvo');
        rule = {
          type: 'dataBar',
          isShowValue: bool(db?.attrs.showValue, true),
          config: {
            min: val(v[0]!),
            max: val(v[1]!),
            isGradient: bool(x14?.attrs.gradient, true),
            positiveColor: ss.theme.color(child(db, 'color')) ?? '#638EC6',
            nativeColor: ss.theme.color(child(x14, 'negativeFillColor')) ?? '#FF0000',
          },
        };
      } else if (t === 'iconSet') {
        const is = child(r, 'iconSet'),
          v = childrenOf(is, 'cfvo'),
          kind = is?.attrs.iconSet ?? '3TrafficLights1',
          rev = bool(is?.attrs.reverse),
          k = v.length;
        rule = {
          type: 'iconSet',
          isShowValue: bool(is?.attrs.showValue, true),
          config: v
            .map((c, i) => ({
              operator: bool(c.attrs.gte, true) ? 'greaterThanOrEqual' : 'greaterThan',
              value: val(c),
              iconType: kind === '3TrafficLights' ? '3TrafficLights1' : kind,
              iconId: String(rev ? i : k - 1 - i),
            }))
            .reverse(),
        };
      }
      if (rule) out.push({ p: +(r.attrs.priority ?? 999), rule: { cfId: `cf${n++}`, ranges, stopIfTrue: bool(r.attrs.stopIfTrue), rule } });
      else notices.push({ element: 'Format bersyarat', sheet, where: cf.attrs.sqref ?? '', detail: `Aturan jenis "${t}" tidak tampil.` });
    }
  }
  return out.sort((a, b) => a.p - b.p).map((x) => x.rule);
}

function readDV(root: XNode): unknown[] {
  const ERR: Record<string, number> = { information: 0, stop: 1, warning: 2 };
  return descendants(root, 'dataValidation').flatMap((d, i) => {
    const type = d.attrs.type ?? 'none';
    const sq = d.attrs.sqref ?? child(d, 'sqref')?.text;
    if (type === 'none' || !sq) return [];
    const g = (k: string) => {
      const n = child(d, k);
      const t = n && (child(n, 'f')?.text ?? n.text);
      if (t === undefined) return undefined;
      if (type === 'list') {
        const m = /^"([\s\S]*)"$/.exec(t);
        return m ? m[1]!.replace(/""/g, '"') : `=${fromFileFormula(t)}`;
      }
      return Number.isNaN(+t) || type === 'custom' ? `=${fromFileFormula(t)}` : t;
    };
    return [
      {
        uid: `dv${i}`,
        type,
        operator: d.attrs.operator ?? 'between',
        formula1: g('formula1'),
        formula2: g('formula2'),
        allowBlank: bool(d.attrs.allowBlank),
        showDropDown: !bool(d.attrs.showDropDown),
        showErrorMessage: bool(d.attrs.showErrorMessage),
        error: d.attrs.error,
        errorTitle: d.attrs.errorTitle,
        errorStyle: ERR[d.attrs.errorStyle ?? 'stop'],
        showInputMessage: bool(d.attrs.showInputMessage),
        prompt: d.attrs.prompt,
        promptTitle: d.attrs.promptTitle,
        renderMode: 0,
        ranges: parseSqref(sq).map(toRange),
      },
    ];
  });
}
