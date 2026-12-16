import { MAX_COL, MAX_ROW, colIndex, colName } from './ref';

/** Jalankan fn hanya pada bagian rumus di luar string "..." dan nama sheet '...'. */
export function mapCode(f: string, fn: (code: string) => string): string {
  return f.replace(/"(?:[^"]|"")*"|'(?:[^']|'')*'|[^"']+/g, (t) => (t[0] === '"' || t[0] === "'" ? t : fn(t)));
}

const REF =
  /(?<![\w.$\]])(\$?)([A-Z]{1,3})(\$?)(\d{1,7})(?![\w.(])|(?<![\w.$\]])(\$?)([A-Z]{1,3}):(\$?)([A-Z]{1,3})(?![\w.(])|(?<![\w.$:\]])(\$?)(\d{1,7}):(\$?)(\d{1,7})(?![\w.(])/gi;

/** Geser referensi relatif, dipakai untuk membuka shared formula. */
export function shiftFormula(f: string, dr: number, dc: number): string {
  if (!dr && !dc) return f;
  const col = (abs: string, s: string) => {
    if (abs) return abs + s;
    const n = colIndex(s) + dc;
    return n < 0 || n >= MAX_COL ? null : colName(n);
  };
  const row = (abs: string, s: string) => {
    if (abs) return abs + s;
    const n = +s + dr;
    return n < 1 || n > MAX_ROW ? null : String(n);
  };
  return mapCode(f, (code) =>
    code.replace(REF, (m, a, b, c, d, e, g, h, i, j, k, l, n) => {
      const parts = b ? [col(a, b), row(c, d)] : g ? [col(e, g), ':', col(h, i)] : [row(j, k), ':', row(l, n)];
      if (b && colIndex(b) >= MAX_COL) return m;
      return parts.includes(null) ? '#REF!' : parts.join('');
    }),
  );
}

/** Fungsi yang lahir setelah format xlsx ditetapkan. Tanpa prefix ini Excel menampilkan #NAME?. */
const XLFN =
  `ACOT ACOTH AGGREGATE ARABIC ARRAYTOTEXT BASE BETA.DIST BETA.INV BINOM.DIST BINOM.DIST.RANGE BINOM.INV BITAND BITLSHIFT BITOR BITRSHIFT BITXOR BYCOL BYROW CEILING.MATH CEILING.PRECISE CHISQ.DIST CHISQ.DIST.RT CHISQ.INV CHISQ.INV.RT CHISQ.TEST CHOOSECOLS CHOOSEROWS COMBINA CONCAT CONFIDENCE.NORM CONFIDENCE.T COT COTH COVARIANCE.P COVARIANCE.S CSC CSCH DAYS DECIMAL DETECTLANGUAGE DROP ENCODEURL ERF.PRECISE ERFC.PRECISE EXPAND EXPON.DIST F.DIST F.DIST.RT F.INV F.INV.RT F.TEST FIELDVALUE FILTERXML FLOOR.MATH FLOOR.PRECISE FORECAST.ETS FORECAST.ETS.CONFINT FORECAST.ETS.SEASONALITY FORECAST.ETS.STAT FORECAST.LINEAR FORMULATEXT GAMMA GAMMA.DIST GAMMA.INV GAMMALN.PRECISE GAUSS GROUPBY HSTACK HYPGEOM.DIST IFNA IFS IMAGE IMCOSH IMCOT IMCSC IMCSCH IMSEC IMSECH IMSINH IMTAN ISFORMULA ISOMITTED ISOWEEKNUM LAMBDA LET LOGNORM.DIST LOGNORM.INV MAKEARRAY MAP MAXIFS MINIFS MODE.MULT MODE.SNGL MUNIT NEGBINOM.DIST NORM.DIST NORM.INV NORM.S.DIST NORM.S.INV NUMBERVALUE PDURATION PERCENTILE.EXC PERCENTILE.INC PERCENTOF PERCENTRANK.EXC PERCENTRANK.INC PERMUTATIONA PHI PIVOTBY POISSON.DIST QUARTILE.EXC QUARTILE.INC RANDARRAY RANK.AVG RANK.EQ REDUCE REGEXEXTRACT REGEXREPLACE REGEXTEST RRI SCAN SEC SECH SEQUENCE SHEET SHEETS SKEW.P SORTBY STDEV.P STDEV.S STOCKHISTORY SWITCH T.DIST T.DIST.2T T.DIST.RT T.INV T.INV.2T T.TEST TAKE TEXTAFTER TEXTBEFORE TEXTJOIN TEXTSPLIT TOCOL TOROW TRANSLATE TRIMRANGE UNICHAR UNICODE UNIQUE VALUETOTEXT VAR.P VAR.S VSTACK WEBSERVICE WEIBULL.DIST WRAPCOLS WRAPROWS XLOOKUP XMATCH XOR Z.TEST`.split(
    ' ',
  );
/** Dua fungsi ini punya prefix ganda. NETWORKDAYS.INTL, WORKDAY.INTL, dan ISO.CEILING sudah ada di ECMA-376, jadi tanpa prefix. */
const XLWS = ['FILTER', 'SORT'];
export const FILE_PREFIX: Record<string, string> = Object.fromEntries([
  ...XLFN.map((n) => [n, '_xlfn.']),
  ...XLWS.map((n) => [n, '_xlfn._xlws.']),
]);

const FN = /(?<![\w.])([A-Z][A-Z0-9.]*)(?=\()/gi;
/** Nama fungsi yang dipakai sebagai argumen, misalnya GROUPBY(a,b,SUM). */
const ETA =
  /(?<=[,(]\s*)(SUM|AVERAGE|MEDIAN|COUNT|COUNTA|MAX|MIN|PRODUCT|ARRAYTOTEXT|CONCAT|STDEV\.S|STDEV\.P|VAR\.S|VAR\.P|MODE\.SNGL|PERCENTOF)(?=\s*[,)])/gi;
const fnPrefix = (code: string) => code.replace(FN, (m) => (FILE_PREFIX[m.toUpperCase()] ?? '') + m.toUpperCase());

/** Nama variabel di LET dan LAMBDA ditulis dengan prefix _xlpm. di file. */
function paramNames(f: string): string[] {
  const names = new Set<string>();
  for (const m of f.matchAll(/(?<![\w.])(LET|LAMBDA)\(/gi)) {
    const args = splitArgs(f, m.index + m[0].length);
    args.slice(0, -1).forEach((a, i) => {
      if ((m[1]!.toUpperCase() === 'LAMBDA' || i % 2 === 0) && /^\s*[A-Za-z_]\w*\s*$/.test(a)) names.add(a.trim());
    });
  }
  return [...names];
}

/** Pecah argumen mulai dari posisi setelah kurung buka, berhenti di kurung tutup pasangannya. */
export function splitArgs(f: string, start: number): string[] {
  const out: string[] = [];
  let depth = 0,
    from = start,
    q = '';
  for (let i = start; i < f.length; i++) {
    const c = f[i]!;
    if (q) {
      if (c === q) q = '';
      continue;
    }
    if (c === '"' || c === "'") q = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) {
      if (depth-- === 0) {
        out.push(f.slice(from, i));
        return out;
      }
    } else if (c === ',' && depth === 0) {
      out.push(f.slice(from, i));
      from = i + 1;
    }
  }
  out.push(f.slice(from));
  return out;
}

/** Rumus seperti yang diketik user menjadi bentuk yang disimpan di XML. */
export function toFileFormula(f: string): string {
  let s = f.replace(/^=/, '');
  for (const p of paramNames(s)) s = mapCode(s, (c) => c.replace(new RegExp(`(?<![\\w.!])${p}(?![\\w.!(])`, 'gi'), `_xlpm.${p}`));
  return mapCode(s, (c) => fnPrefix(c.replace(ETA, (m) => `_xleta.${m.toUpperCase()}`)));
}

/** Kebalikannya: bentuk XML menjadi rumus yang dibaca user dan mesin hitung. */
export function fromFileFormula(f: string): string {
  return mapCode(f, (c) => c.replace(/_xlfn\.(_xlws\.)?|_xlws\.|_xlpm\.|_xleta\.|_xludf\./g, ''));
}

/** Versi tampilan dengan pemisah titik koma, untuk Excel ber-regional Indonesia. Koma di dalam {array} menjadi titik miring terbalik. */
export function localizeFormula(f: string, sep: ';' | ','): string {
  if (sep === ',') return f;
  let depth = 0;
  return mapCode(f, (c) =>
    c.replace(/(\d)\.(\d)|[{},]/g, (m, a, b) => {
      if (a) return `${a},${b}`;
      if (m === '{') depth++;
      else if (m === '}') depth--;
      else return depth ? '\\' : ';';
      return m;
    }),
  );
}
