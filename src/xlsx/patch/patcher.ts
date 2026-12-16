import { strToU8, zipSync } from 'fflate';
import { dirOf, openPackage, relsPath, resolvePath, textOf, type Parts } from '../read/package';
import { child, childrenOf, escapeXml, parseAttrs, parseXml } from '../xml';
import { colWidthFromPixels, maxDigitWidth } from '../read/convert';
import { rangeA1 } from '../ref';
import { patchSheetXml, type CellOut } from './sheet-xml';
import type { CellStyle, Patch } from './types';

const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
  CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

export interface PatchResult {
  bytes: Uint8Array;
  changed: string[];
}

/** Salin paket asli, lalu ubah hanya bagian XML yang disentuh patch. Tanpa patch, bytes asli dikembalikan apa adanya. */
export function applyPatches(original: Uint8Array, patches: Patch[]): PatchResult {
  if (!patches.length) return { bytes: original, changed: [] };
  const parts = openPackage(original);
  const before = new Map(Object.entries(parts));
  const set = (n: string, s: string) => {
    parts[n] = strToU8(s);
  };
  const get = (n: string) => {
    const t = textOf(parts, n);
    if (t === undefined) throw new Error(`Bagian ${n} tidak ada`);
    return t;
  };
  const root = parseXml(get('_rels/.rels'));
  const wbPart = resolvePath('', root.children.find((r) => /\/officeDocument$/.test(r.attrs.Type!))!.attrs.Target!);
  const wbRelsPart = relsPath(wbPart);
  const addRel = (type: string, target: string): string => {
    let x = get(wbRelsPart);
    const ids = new Set([...x.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1]));
    let n = ids.size + 1;
    while (ids.has(`rId${n}`)) n++;
    const p = /<((?:\w+:)?)Relationships\b/.exec(x)![1]!;
    const tag = `<${p}Relationship Id="rId${n}" Type="${type}" Target="${target}"/>`;
    x = x.replace(new RegExp(`</${p}Relationships>|<${p}Relationships\\b[^>]*/>`), (m) =>
      m.startsWith('</') ? tag + m : `${m.slice(0, -2)}>${tag}</${p}Relationships>`,
    );
    set(wbRelsPart, x);
    return `rId${n}`;
  };
  const addType = (part: string, type: string) => {
    const x = get('[Content_Types].xml');
    const p = /<((?:\w+:)?)Types\b/.exec(x)![1]!;
    set('[Content_Types].xml', x.replace(`</${p}Types>`, `<${p}Override PartName="/${part}" ContentType="${type}"/></${p}Types>`));
  };
  const relsNow = () => parseXml(get(wbRelsPart)).children;
  const relPart = (type: string) => {
    const r = relsNow().find((x) => x.attrs.Type!.endsWith(`/${type}`));
    return r && resolvePath(wbPart, r.attrs.Target!);
  };

  const sheets = new Map<string, string>();
  const wb = parseXml(get(wbPart));
  const rel = new Map(relsNow().map((r) => [r.attrs.Id!, resolvePath(wbPart, r.attrs.Target!)]));
  for (const s of childrenOf(child(wb, 'sheets'), 'sheet')) sheets.set(s.attrs.name!, rel.get(s.attrs['r:id']!)!);

  for (const p of patches)
    if (p.type === 'addSheet') {
      let n = 1;
      const dir = `${dirOf(wbPart)}worksheets/`;
      while (parts[`${dir}sheet${n}.xml`]) n++;
      const part = `${dir}sheet${n}.xml`;
      set(
        part,
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="${M}" xmlns:r="${R}"><dimension ref="A1"/><sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><sheetData/><pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`,
      );
      const rid = addRel(`${R}/worksheet`, `worksheets/sheet${n}.xml`);
      addType(part, `${CT}.worksheet+xml`);
      let x = get(wbPart);
      const pf = /<((?:\w+:)?)workbook\b/.exec(x)![1]!;
      const id = Math.max(0, ...[...x.matchAll(/\bsheetId="(\d+)"/g)].map((m) => +m[1]!)) + 1;
      // Prefix relasi di file user belum tentu "r", jadi dideklarasikan lagi di elemen ini
      x = x.replace(
        `</${pf}sheets>`,
        `<${pf}sheet xmlns:r="${R}" name="${escapeXml(p.name)}" sheetId="${id}" r:id="${rid}"/></${pf}sheets>`,
      );
      set(wbPart, x);
      sheets.set(p.name, part);
    }

  const stylesPart = relPart('styles');
  const styler = stylesPart ? new Styler(get(stylesPart)) : null;
  const perSheet = new Map<string, { cells: Map<number, Map<number, CellOut>>; widths: Map<number, number> }>();
  let hasFormula = false,
    cm: number | undefined;
  const mdw = styler?.mdw ?? 7;
  for (const p of patches) {
    if (p.type === 'addSheet') continue;
    const part = sheets.get(p.sheet);
    if (!part) throw new Error(`Sheet ${p.sheet} tidak ada`);
    let e = perSheet.get(part);
    if (!e) perSheet.set(part, (e = { cells: new Map(), widths: new Map() }));
    if (p.type === 'setColumnWidth') {
      e.widths.set(p.c, colWidthFromPixels(p.px, mdw));
      continue;
    }
    let row = e.cells.get(p.r);
    if (!row) e.cells.set(p.r, (row = new Map()));
    const o: CellOut = { v: p.v ?? null };
    if (p.f) {
      o.f = p.f;
      hasFormula = true;
      if (p.spill) {
        cm ??= dynamicArrayMeta();
        o.cm = cm;
        o.array = rangeA1({ r1: p.r, c1: p.c, r2: p.r + p.spill.rows - 1, c2: p.c + p.spill.cols - 1 });
      }
    }
    if (p.style && styler) o.s = styler.xf(p.style);
    else if (row.get(p.c)?.s !== undefined) o.s = row.get(p.c)!.s;
    row.set(p.c, o);
  }
  for (const [part, e] of perSheet) set(part, patchSheetXml(get(part), e.cells, e.widths));
  if (styler?.dirty) set(stylesPart!, styler.toString());

  if (perSheet.size) {
    // Nilai sel bisa menjadi masukan rumus lain, jadi Excel selalu diminta menghitung ulang
    let x = get(wbPart);
    const pf = /<((?:\w+:)?)workbook\b/.exec(x)![1]!;
    const calc = new RegExp(`<${pf}calcPr\\b([^>]*?)(/?)>`).exec(x);
    if (calc) x = x.replace(calc[0], `<${pf}calcPr${calc[1]!.replace(/\sfullCalcOnLoad="[^"]*"/, '')} fullCalcOnLoad="1"${calc[2]}>`);
    else {
      const after = new RegExp(`</${pf}definedNames>|</${pf}externalReferences>|</${pf}functionGroups>|</${pf}sheets>`, 'g');
      const last = [...x.matchAll(after)].at(-1)!;
      const at = last.index + last[0].length;
      x = `${x.slice(0, at)}<${pf}calcPr fullCalcOnLoad="1"/>${x.slice(at)}`;
    }
    set(wbPart, x);
    const overwrote = hasFormula || [...perSheet.values()].some((e) => e.cells.size);
    const chain = relPart('calcChain');
    if (overwrote && chain) {
      delete parts[chain];
      set(wbRelsPart, get(wbRelsPart).replace(/<(?:\w+:)?Relationship\b[^>]*\/calcChain"[^>]*?\/>/, ''));
      set(
        '[Content_Types].xml',
        get('[Content_Types].xml').replace(new RegExp(`<(?:\\w+:)?Override\\b[^>]*PartName="/${chain.replace(/\./g, '\\.')}"[^>]*?/>`), ''),
      );
    }
  }
  const changed = [...new Set([...Object.keys(parts), ...before.keys()])].filter((n) => parts[n] !== before.get(n));
  return { bytes: zipSync(parts, { level: 6 }), changed };

  /** Metadata XLDAPR membuat Excel memperlakukan rumus sebagai dynamic array, bukan rumus array lama. Mengembalikan indeks cm (mulai dari 1). */
  function dynamicArrayMeta(): number {
    const ext =
      '<ext uri="{bdbb8cdc-fa1e-496e-a857-3c3f30c029c3}"><xda:dynamicArrayProperties xmlns:xda="http://schemas.microsoft.com/office/spreadsheetml/2017/dynamicarray" fDynamic="1" fCollapsed="0"/></ext>';
    const type =
      '<metadataType name="XLDAPR" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1" cellMeta="1"/>';
    const existing = relPart('sheetMetadata');
    if (!existing) {
      const part = `${dirOf(wbPart)}metadata.xml`;
      set(
        part,
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<metadata xmlns="${M}"><metadataTypes count="1">${type}</metadataTypes><futureMetadata name="XLDAPR" count="1"><bk><extLst>${ext}</extLst></bk></futureMetadata><cellMetadata count="1"><bk><rc t="1" v="0"/></bk></cellMetadata></metadata>`,
      );
      addRel(`${R}/sheetMetadata`, 'metadata.xml');
      addType(part, `${CT}.sheetMetadata+xml`);
      return 1;
    }
    let x = get(existing);
    const doc = parseXml(x);
    const types = childrenOf(child(doc, 'metadataTypes'), 'metadataType');
    let ti = types.findIndex((t) => t.attrs.name === 'XLDAPR') + 1;
    const bks = childrenOf(child(doc, 'cellMetadata'), 'bk');
    const bump = (tag: string, add: string) => {
      x = x.replace(
        new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`),
        (_, a: string, b: string) => `<${tag}${a.replace(/count="(\d+)"/, (_m, n: string) => `count="${+n + 1}"`)}>${b}${add}</${tag}>`,
      );
    };
    if (ti) {
      const hit = bks.findIndex((b) => child(b, 'rc')?.attrs.t === String(ti));
      if (hit >= 0) return hit + 1;
    } else {
      bump('metadataTypes', type);
      ti = types.length + 1;
      const fm = `<futureMetadata name="XLDAPR" count="1"><bk><extLst>${ext}</extLst></bk></futureMetadata>`;
      x = x.replace(/<cellMetadata\b|<valueMetadata\b|<extLst>\s*(?=<ext[^>]*>[\s\S]*<\/metadata>)|<\/metadata>/, (m) => fm + m);
    }
    if (child(doc, 'cellMetadata')) bump('cellMetadata', `<bk><rc t="${ti}" v="0"/></bk>`);
    else x = x.replace(/<valueMetadata\b|<\/metadata>/, (m) => `<cellMetadata count="1"><bk><rc t="${ti}" v="0"/></bk></cellMetadata>${m}`);
    set(existing, x);
    return bks.length + 1;
  }
}

/** Menambah xf, font, fill, dan numFmt di ujung daftar. Entri yang sudah ada tidak pernah diubah. */
class Styler {
  dirty = false;
  mdw = 7;
  private cache = new Map<string, number>();
  private p: string;
  constructor(private x: string) {
    this.p = /<((?:\w+:)?)styleSheet\b/.exec(x)?.[1] ?? '';
    const f = this.items('fonts', 'font')[0];
    if (f) {
      const n = parseXml(f);
      this.mdw = maxDigitWidth(child(n, 'name')?.attrs.val ?? 'Calibri', +(child(n, 'sz')?.attrs.val ?? 11));
    }
  }
  toString() {
    return this.x;
  }
  private block(tag: string) {
    return new RegExp(`<${this.p}${tag}\\b([^>]*?)(?:/>|>([\\s\\S]*?)</${this.p}${tag}>)`).exec(this.x);
  }
  private items(tag: string, item: string): string[] {
    const b = this.block(tag)?.[2] ?? '';
    return b.match(new RegExp(`<${this.p}${item}\\b(?:[^>]*?/>|[^>]*>[\\s\\S]*?</${this.p}${item}>)`, 'g')) ?? [];
  }
  private push(tag: string, item: string, xml: string): number {
    const n = this.items(tag, item).length,
      b = this.block(tag);
    if (!b) throw new Error(`${tag} tidak ada`);
    this.x = `${this.x.slice(0, b.index)}<${this.p}${tag}${b[1]!.replace(/\scount="\d+"/, '')} count="${n + 1}">${b[2] ?? ''}${xml}</${this.p}${tag}>${this.x.slice(b.index + b[0].length)}`;
    this.dirty = true;
    return n;
  }
  private numFmt(code: string): number {
    const p = this.p;
    const all = this.items('numFmts', 'numFmt').map((n) => parseAttrs(n));
    const hit = all.find((a) => a.formatCode === code);
    if (hit) return +hit.numFmtId!;
    const id = Math.max(163, ...all.map((a) => +a.numFmtId!)) + 1;
    const xml = `<${p}numFmt numFmtId="${id}" formatCode="${escapeXml(code)}"/>`;
    if (this.block('numFmts')) this.push('numFmts', 'numFmt', xml);
    else {
      this.x = this.x.replace(new RegExp(`<${p}styleSheet\\b[^>]*>`), (m) => `${m}<${p}numFmts count="1">${xml}</${p}numFmts>`);
      this.dirty = true;
    }
    return id;
  }
  xf(s: CellStyle): number {
    if (!s.numFmt && s.bold === undefined && !s.fill) return s.base;
    const key = JSON.stringify(s),
      hit = this.cache.get(key);
    if (hit !== undefined) return hit;
    const p = this.p;
    const src = this.items('cellXfs', 'xf')[s.base] ?? `<${p}xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>`;
    const put = (x: string, k: string, v: string) =>
      new RegExp(`\\s${k}="`).test(x)
        ? x.replace(new RegExp(`(\\s${k}=")[^"]*"`), `$1${v}"`)
        : x.replace(/^<[\w:]+/, (m) => `${m} ${k}="${v}"`);
    let x = src;
    const at = parseAttrs(src);
    if (s.numFmt) {
      x = put(x, 'numFmtId', String(s.numFmt === 'General' ? 0 : this.numFmt(s.numFmt)));
      x = put(x, 'applyNumberFormat', '1');
    }
    if (s.bold !== undefined) {
      const f = this.items('fonts', 'font')[+(at.fontId ?? 0)] ?? `<${p}font/>`;
      const bare = f.replace(new RegExp(`<${p}b\\b[^>]*/>`), '');
      const has = bare.length !== f.length;
      if (s.bold !== has) {
        const nf = !s.bold
          ? bare
          : /\/>$/.test(bare) && !bare.includes('</')
            ? `<${p}font><${p}b/></${p}font>`
            : bare.replace(new RegExp(`^<${p}font\\b[^>]*>`), (m) => `${m}<${p}b/>`);
        x = put(put(x, 'fontId', String(this.push('fonts', 'font', nf))), 'applyFont', '1');
      }
    }
    if (s.fill)
      x = put(
        put(
          x,
          'fillId',
          String(
            this.push(
              'fills',
              'fill',
              `<${p}fill><${p}patternFill patternType="solid"><${p}fgColor rgb="FF${s.fill.replace('#', '')}"/><${p}bgColor indexed="64"/></${p}patternFill></${p}fill>`,
            ),
          ),
        ),
        'applyFill',
        '1',
      );
    const i = this.push('cellXfs', 'xf', x);
    this.cache.set(key, i);
    return i;
  }
}

/** Paket xlsx minimal untuk masukan CSV, yang tidak punya paket asli. */
export function blankPackage(sheet: string): Uint8Array {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',
    P = 'http://schemas.openxmlformats.org/package/2006';
  return zipSync(
    Object.fromEntries(
      Object.entries({
        '[Content_Types].xml': `${X}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${CT}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}.styles+xml"/></Types>`,
        '_rels/.rels': `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
        'xl/workbook.xml': `${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="${escapeXml(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
        'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
        'xl/worksheets/sheet1.xml': `${X}<worksheet xmlns="${M}" xmlns:r="${R}"><dimension ref="A1"/><sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><sheetData/><pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`,
        'xl/styles.xml': `${X}<styleSheet xmlns="${M}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
      }).map(([k, v]) => [k, strToU8(v)]),
    ) as Parts,
  );
}
