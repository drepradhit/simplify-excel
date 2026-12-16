import type { Scalar } from '../xlsx/patch/types';

export type NumStyle = 'id' | 'en' | 'ambiguous';
export type DateOrder = 'dmy' | 'mdy' | 'ymd' | 'ambiguous';

const clean = (s: string) => s.replace(/[\s ]/g, '').replace(/^\((.*)\)$/, '-$1').replace(/^(-?)(?:rp\.?|idr|usd|\$|€)/i, '$1').replace(/^(?:rp\.?|\$)(-)/i, '$1');
const ID = /^[-+]?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/;
const EN = /^[-+]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?%?$/;

/** null kalau teksnya bukan angka. "1.234" bisa berarti seribuan atau satu koma sekian, jadi ambigu. */
export function numberStyle(s: string): NumStyle | 'plain' | null {
  const t = clean(s);
  const id = ID.test(t), en = EN.test(t);
  if (!t || (!id && !en) || /^[-+]?0\d/.test(t) || (/^\d{11,}$/.test(t) && s.trim() === t)) return null;
  return id && en ? (/[.,]/.test(t) ? 'ambiguous' : 'plain') : id ? (/^[-+]?\d+,\d{3}$/.test(t) ? 'ambiguous' : 'id') : /^[-+]?\d{1,3}\.\d{3}$/.test(t) ? 'ambiguous' : 'en';
}

export function parseNumber(s: string, style: 'id' | 'en'): number | null {
  const t = clean(s);
  if (!(style === 'id' ? ID : EN).test(t)) return null;
  const n = Number((style === 'id' ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '')).replace('%', ''));
  return Number.isFinite(n) ? (t.endsWith('%') ? n / 100 : n) : null;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'mei|may', 'jun', 'jul', 'agu|aug|ags', 'sep', 'okt|oct', 'nov', 'des|dec'].map((m) => new RegExp(`^(${m})`, 'i'));
export const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** Nomor seri Excel (sistem 1900). */
export const toSerial = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m - 1, d) / 864e5) + 25569;
export function fromSerial(n: number): { y: number; m: number; d: number } {
  const x = new Date(Math.floor(n - 25569) * 864e5);
  return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() };
}

interface DateParts { a: number; b: number; y: number; order: DateOrder }
export function dateParts(s: string): DateParts | null {
  const t = s.trim().replace(/^[a-z']+,\s*/i, '');
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/.exec(t);
  if (m) return valid(+m[1]!, +m[2]!, +m[3]!) ? { a: +m[2]!, b: +m[3]!, y: +m[1]!, order: 'ymd' } : null;
  m = /^(\d{1,2})[-/.\s](\d{1,2})[-/.\s](\d{2}|\d{4})(?:\s.*)?$/.exec(t);
  if (m) {
    const a = +m[1]!, b = +m[2]!, y = year(m[3]!);
    const dmy = valid(y, b, a), mdy = valid(y, a, b);
    return dmy || mdy ? { a, b, y, order: a === b ? 'dmy' : dmy && mdy ? 'ambiguous' : dmy ? 'dmy' : 'mdy' } : null;
  }
  m = /^(\d{1,2})[-/\s]([a-z]{3,10})\.?[-/\s,]+(\d{2}|\d{4})$/i.exec(t);
  if (m) { const k = MONTHS.findIndex((x) => x.test(m![2]!)) + 1, y = year(m[3]!); return k && valid(y, k, +m[1]!) ? { a: +m[1]!, b: k, y, order: 'dmy' } : null; }
  return null;
}
const year = (s: string) => (s.length === 2 ? (+s < 30 ? 2000 : 1900) + +s : +s);
const valid = (y: number, m: number, d: number) => y >= 1900 && y < 2200 && m >= 1 && m <= 12 && d >= 1 && d <= new Date(Date.UTC(y, m, 0)).getUTCDate();

export function parseDate(s: string, order: 'dmy' | 'mdy'): number | null {
  const p = dateParts(s);
  if (!p) return null;
  const [m, d] = p.order === 'ymd' ? [p.a, p.b] : p.order === 'mdy' || (p.order === 'ambiguous' && order === 'mdy') ? [p.a, p.b] : [p.b, p.a];
  return valid(p.y, m, d) ? toSerial(p.y, m, d) : null;
}

export const isDateFormat = (f: string | undefined) => !!f && /[dmyhs]/i.test(f.replace(/"[^"]*"|\\.|\[(?:\$[^\]]*|red|blue|green|black|white|cyan|magenta|yellow|color\s*\d+|[<>=][^\]]*)\]|general/gi, ''));
export const isBlank = (v: Scalar | undefined) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
export const isErr = (v: Scalar | undefined) => typeof v === 'string' && /^#(DIV\/0!|N\/A|NAME\?|NULL!|NUM!|REF!|VALUE!|SPILL!|CALC!)$/.test(v);

/** Kunci pembanding yang meniru COUNTIF dan MATCH: huruf besar-kecil diabaikan, angka dan teks dibedakan. */
export const keyOf = (v: Scalar | undefined): string => (v === null || v === undefined ? '' : typeof v === 'number' ? `n${v}` : typeof v === 'boolean' ? `b${v}` : `s${v.toLowerCase()}`);
/** Urutan Excel: angka, teks, boolean, lalu kosong. */
export function compare(a: Scalar | undefined, b: Scalar | undefined): number {
  const rank = (v: Scalar | undefined) => (isBlank(v) ? 9 : typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);
  const d = rank(a) - rank(b);
  if (d) return d;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a ?? '').localeCompare(String(b ?? ''), 'id', { sensitivity: 'base', numeric: false });
}
