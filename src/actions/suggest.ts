// Saran pekerjaan dari judul dan isi kolom. Semua dibaca di browser, tanpa AI dan tanpa jaringan.
import { detectTable, type Column } from '../detect/table';
import { isBlank, isDateFormat, keyOf } from '../detect/values';
import { Ctx } from './ctx';
import { scoreColumns, usedWeights } from './hitung/weighted';
import { actionById } from './index';
import { check, defaults, missing, type Dest } from './run';
import { RE, totalOf } from './shared';
import type { ActionDef, Input } from './types';

export interface Suggestion { action: ActionDef; title: string; why: string; input: Input; dest: Dest; other: string }
interface Idea { id: string; title: string; why: string; input?: Input; /** Kolom kosong yang judulnya menunggu hasil ini. */ fill?: RegExp; other?: string }

const MONTH = /^(jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)/i;
const ID_LIKE = /^no\b|nomor|kode|code|\bid\b|\b(nik|nis|nisn|nip|nim|nidn|npwp|ktp|npm|rekening|resi|sku|rt|rw)\b|kode pos|tahun|year|telp|\bhp\b/i;
const list = (names: string[]) => (names.length < 2 ? names.join('') : names.length > 4 ? `${names.slice(0, 2).join(', ')}, sampai ${names.at(-1)}` : `${names.slice(0, -1).join(', ')}${names.length > 2 ? ',' : ''} dan ${names.at(-1)}`);
const n = (x: number) => x.toLocaleString('id-ID');

function ideas(c: Ctx): Idea[] {
  const cols = c.table.columns.filter((k) => k.name), out: Idea[] = [], used = new Set<number>(), sample = c.rows.slice(0, 2000);
  const find = (re: RegExp, type?: Column['type'], not?: RegExp) => cols.find((k) => k.filled && (!type || k.type === type) && re.test(k.name) && !not?.test(k.name));
  const some = (k: Column, ok: (v: unknown) => boolean) => sample.some((r) => ok(c.val(r, k.c)));
  // Jam dan tanggal sama-sama bertipe date. Jam nilainya di bawah 1
  const isTime = (k?: Column) => !!k && !some(k, (v) => typeof v === 'number' && v >= 1);
  const repeats = (k: Column) => { const u = c.unique(k.c).length; return u > 1 && u < k.filled && u <= 200; };
  // Nama kolom dicek dulu. Kalau tidak ada yang dikenal, yang isinya paling sering berulang dianggap kelompok
  const groups = cols.filter((k) => k.type === 'text' && repeats(k) && !/satuan|keterangan|catatan|^unit$/i.test(k.name) && (RE.group.test(k.name) || c.unique(k.c).length <= k.filled / 2)).map((k) => ({ k, rank: /^status/i.test(k.name) ? 2 : RE.group.test(k.name) ? 0 : 1, u: c.unique(k.c).length })).sort((a, b) => a.rank - b.rank || (a.rank ? a.u - b.u : 0));
  const group = groups[0]?.k;

  const broken = cols.find((k) => k.textNumbers && !ID_LIKE.test(k.name)), badDate = cols.find((k) => k.textDates);
  // Beberapa sel saja: pekerjaannya sendiri sudah menawarkan perbaikan, jadi tidak perlu di urutan pertama
  const urgent: Idea[] = [], later: Idea[] = [], place = (k: Column, count: number) => (count > k.filled / 2 ? urgent : later);
  if (broken) place(broken, broken.textNumbers).push({ id: 'text-to-number', title: `Ubah teks di kolom ${broken.label} jadi angka`, why: `${n(broken.textNumbers)} angka tersimpan sebagai teks, jadi tidak ikut terhitung.`, input: { kolom: broken.c } });
  if (badDate) place(badDate, badDate.textDates).push({ id: 'text-to-date', title: `Ubah teks di kolom ${badDate.label} jadi tanggal`, why: `${n(badDate.textDates)} tanggal tersimpan sebagai teks, jadi tidak bisa dihitung atau diurutkan.`, input: { kolom: badDate.c } });

  const scores = scoreColumns(c), final = find(RE.final, 'number');
  if (scores.length > 1) {
    const w = usedWeights(c), names = list((w ? w.weights.map((x) => c.col(x.c!)) : scores).map((k) => k.name));
    out.push({ id: 'weighted', title: `Hitung nilai akhir dari ${names}`, why: w ? `Bobotnya kebaca dari kolom ${w.from}: ${w.weights.map((x) => `${String(x.w).replace('.', ',')}%`).join(', ')}. Bisa kamu ubah.` : 'Tiap nilai punya bobot sendiri, misalnya UAS lebih besar. Bobotnya kamu yang atur.', fill: /nilai\s*akhir|nilai\s*rapor|^nilai$|^total$/i });
    scores.forEach((k) => used.add(k.c));
  }
  if (final) {
    out.push({ id: 'levels', title: `Beri predikat A, B, C, D dari ${final.label}`, why: 'Batas tiap predikat bisa kamu ganti.', input: { kolom: final.c }, fill: /predikat|grade|huruf|mutu/i });
    out.push({ id: 'rank', title: `Beri peringkat dari ${final.label}`, why: 'Nomor 1 untuk nilai terbesar.', input: { kolom: final.c }, fill: /peringkat|ranking|rank|juara/i });
    if (group) out.push({ id: 'average-by-group', title: `Rata-rata ${final.label} tiap ${group.label}`, why: 'Hasilnya di sheet baru.', input: { nilai: final.c, kelompok: group.c } });
    used.add(final.c);
  }
  if (scores.length > 1) out.push({ id: 'average-row', title: `Rata-rata ${list(scores.map((k) => k.name))} tiap baris`, why: 'Semua nilai dianggap sama penting, tanpa bobot.', input: { kolom: scores.map((k) => k.c) }, fill: /rata-?\s?rata|rerata/i });

  const months = cols.filter((k) => k.type === 'number' && MONTH.test(k.name));
  if (months.length > 2) { const span = `${months[0]!.name} sampai ${months.at(-1)!.name}`, input = { kolom: months.map((k) => k.c) }; out.push({ id: 'sum-row', title: `Jumlahkan ${span} tiap baris`, why: `${months.length} kolom bulan dijumlahkan ke samping.`, input, fill: /total|jumlah/i }, { id: 'average-row', title: `Rata-rata ${span} tiap baris`, why: 'Hasilnya satu angka di tiap baris.', input, fill: /rata-?\s?rata|rerata/i }); months.forEach((k) => used.add(k.c)); }

  const cost = find(RE.cost, 'number'), sell = find(RE.sell, 'number', RE.cost), qty = find(RE.qty, 'number', /harga|bayar/i), price = find(RE.price, 'number', /total|jumlah|modal|beli/i);
  const series = [...cols.filter((k) => k.type === 'number' && k.filled && !used.has(k.c)).reduce((m, k) => { const p = /^(.*?)\s*[._-]?\d{1,2}$/.exec(k.name)?.[1]?.toLowerCase(); if (p) m.set(p, [...(m.get(p) ?? []), k]); return m; }, new Map<string, Column[]>()).values()].find((x) => x.length > 2);
  if (series) { const range = `${series[0]!.name} sampai ${series.at(-1)!.name}`, input = { kolom: series.map((k) => k.c) }; out.push({ id: 'average-row', title: `Rata-rata ${range} tiap baris`, why: `${series.length} kolom berurutan dihitung ke samping.`, input, fill: /rata-?\s?rata|rerata/i }, { id: 'sum-row', title: `Jumlahkan ${range} tiap baris`, why: 'Hasilnya satu angka di tiap baris.', input, fill: /total|jumlah|skor/i }); series.forEach((k) => used.add(k.c)); }

  const plus = cols.filter((k) => k.type === 'number' && k.filled && RE.plus.test(k.name)), minus = cols.filter((k) => k.type === 'number' && k.filled && RE.minus.test(k.name)), net = cols.find((k) => /bersih|\bthp\b|take home|diterima|akhir|sisa|netto/i.test(k.name));
  if (plus.length && minus.length && !net?.filled) out.push({ id: 'plus-minus', title: `Hitung ${net?.name ?? (minus.some((k) => /keluar|terpakai|rusak/i.test(k.name)) ? 'sisa akhir' : 'gaji bersih')} tiap baris`, why: `${list(plus.map((k) => k.name))}, dikurangi ${list(minus.map((k) => k.name))}.`, input: { tambah: plus.map((k) => k.c), kurang: minus.map((k) => k.c) }, fill: /bersih|\bthp\b|take home|diterima|akhir|sisa|netto/i });

  // Angka utama: nama yang dikenal, kalau tidak ada kolom angka dengan nilai rata-rata terbesar
  const rowNo = (k: Column) => c.rows.slice(0, 30).every((r, j) => { const v = c.val(r, k.c); return v === null || v === j + 1; });
  const values = cols.filter((k) => k.type === 'number' && k.filled && !used.has(k.c) && k !== qty && !ID_LIKE.test(k.name) && !rowNo(k) && !/harga|hrg|price|saldo|balance|stok|stock|sisa|bunga|tenor|usia|umur|\bage\b|%|persen/i.test(k.name));
  const mean = (k: Column) => sample.reduce((a, r) => a + Math.abs(c.num(r, k.c)), 0);
  const amount = cols.find((k) => k.type === 'number' && k.filled && RE.total.test(k.name) && !used.has(k.c) && k !== qty && !/harga (jual|modal|beli|satuan)|target/i.test(k.name) && !rowNo(k)) ?? values.map((k) => ({ k, m: mean(k) })).sort((a, b) => b.m - a.m)[0]?.k ?? (price && qty ? qty : undefined);
  const known = !!amount && RE.total.test(amount.name);
  if (qty && price && !known) out.push({ id: 'arithmetic', title: `Hitung ${qty.label} x ${price.label} tiap baris`, why: 'Belum ada kolom total di tabel ini.', input: { a: qty.c, op: '*', b: price.c }, fill: /total|jumlah|subtotal|bayar/i });
  if (cost && sell) out.push({ id: 'margin', title: `Hitung untung dari ${cost.label} dan ${sell.label}`, why: 'Hasilnya persen margin dan markup tiap baris.', input: { modal: cost.c, jual: sell.c } });
  const real = find(/realisasi|aktual|actual|capaian/i, 'number'), target = find(/target|pagu|anggaran|budget/i, 'number', /realisasi|sisa/i);
  if (real && target) out.push({ id: 'target', title: `Hitung capaian ${real.label} dari ${target.label}`, why: 'Hasilnya persen di tiap baris.', input: { realisasi: real.c, target: target.c }, fill: /capaian|persen|%/i });
  if (amount && group) out.push({ id: 'sum-by-group', title: `${totalOf(amount.label)} tiap ${group.label}`, why: `Ada ${n(c.unique(group.c).length)} isi berbeda di kolom ${group.label}. Hasilnya di sheet baru.`, input: { nilai: amount.c, kelompok: group.c } });

  for (const sheet of c.src.sheets()) {
    if (sheet === c.t.sheet || c.src.data(sheet)?.hidden || out.some((x) => x.id === 'lookup')) continue;
    const o = detectTable(c.src, sheet); if (!o || o.r2 < o.r1 || o.columns.length < 2) continue;
    for (const k of cols.filter((x) => x.filled && RE.code.test(x.name) && repeats(x))) {
      const mine = new Set(sample.slice(0, 200).map((r) => keyOf(c.val(r, k.c))).filter(Boolean));
      const key = o.columns.find((x) => { const all = c.rowsOf(o).map((r) => keyOf(c.val(r, x.c, sheet))).filter(Boolean), own = new Set(all); return own.size === all.length && [...mine].filter((v) => own.has(v)).length >= mine.size / 2; });
      const take = key && o.columns.filter((x) => x !== key && x.name && x.filled && !cols.some((y) => y.name.toLowerCase() === x.name.toLowerCase()))[0];
      if (key && take) { out.push({ id: 'lookup', title: `Ambil ${take.label} dari sheet ${sheet}`, why: `Dicocokkan lewat ${k.label}. Kolom lain di sheet itu juga bisa diambil.`, input: { kunci: k.c, tabel: sheet, kunciLain: key.c, ambil: [take.c] }, other: sheet }); break; }
    }
  }

  const dates = cols.filter((k) => k.type === 'date' && k.filled), day = (re: RegExp) => dates.find((k) => re.test(k.name) && !isTime(k)), due = day(RE.due), born = day(/lahir|birth/i), joined = day(/masuk|join|bergabung/i), when = dates.find((k) => !isTime(k) && k !== due && k !== born && k !== joined && isDateFormat(k.fmt)) ?? day(/kirim|mulai|start/i);
  const inAt = dates.find((k) => isTime(k) && RE.start.test(k.name)), outAt = dates.find((k) => isTime(k) && RE.end.test(k.name));
  if (inAt && outAt) out.push({ id: 'work-hours', title: `Hitung jam kerja dari ${inAt.label} sampai ${outAt.label}`, why: 'Shift yang lewat tengah malam tetap benar.', input: { masuk: inAt.c, pulang: outAt.c } });
  if (born) out.push({ id: 'age', title: `Hitung umur dari ${born.label}`, why: 'Umurnya dihitung sampai hari filenya dibuka.', input: { bentuk: 'Y', tanggal: born.c }, fill: /umur|usia/i });
  if (joined) out.push({ id: 'age', title: `Hitung masa kerja dari ${joined.label}`, why: 'Hasilnya dalam tahun dan bulan.', input: { bentuk: 'YM', tanggal: joined.c }, fill: /masa kerja|lama kerja/i });
  const from = dates.find((k) => !isTime(k) && RE.start.test(k.name) && k !== joined), to = dates.find((k) => !isTime(k) && k !== from && RE.end.test(k.name));
  if (from && to) out.push({ id: 'date-diff', title: `Hitung lama dari ${from.label} sampai ${to.label}`, why: 'Hasilnya jumlah hari di tiap baris.', input: { awal: from.c, akhir: to.c } });
  if (due) out.push({ id: 'overdue', title: `Tandai yang lewat ${due.label}`, why: 'Dibandingkan dengan tanggal hari filenya dibuka.', input: { tanggal: due.c } });
  if (amount && when) out.push({ id: 'monthly', title: `Rekap ${amount.label} per bulan`, why: `Bulannya dibaca dari ${when.label}.`, input: { nilai: amount.c, tanggal: when.c } });

  const messy = cols.find((k) => k.type === 'text' && some(k, (v) => typeof v === 'string' && v.trim() !== '' && /^\s|\s$|\s{2}/.test(v)));
  if (messy) out.push({ id: 'trim', title: `Rapikan spasi di kolom ${messy.label}`, why: 'Ada spasi berlebih, bikin data yang sama terbaca beda.', input: { kolom: messy.c } });
  const phone = cols.find((k) => k.filled && RE.phone.test(k.name));
  if (phone) out.push({ id: 'phone', title: `Samakan format ${phone.label}`, why: 'Pilih awalan 08, +62, atau 62.', input: { kolom: phone.c } });
  const code = cols.find((k) => /faktur|invoice|\bnik\b|\bnis\b|nomor|^no\.?\s/i.test(k.name) && k.filled), twice = code ? code.filled - c.unique(code.c).length : 0;
  if (code && twice && twice < code.filled / 4) out.push({ id: 'mark-duplicates', title: `Tandai ${code.label} yang dobel`, why: `${n(twice)} isinya muncul lebih dari sekali.`, input: { kolom: code.c } });
  const gaps = c.rows.filter((r) => c.table.columns.every((k) => isBlank(c.val(r, k.c)))).length;
  if (gaps) out.push({ id: 'remove-blank-rows', title: 'Buang baris kosong di tengah tabel', why: `Ada ${n(gaps)} baris kosong. Datamu yang asli tidak diubah.` });

  const any = amount && /[a-z]/i.test(amount.name) ? amount : undefined;
  if (any) out.push({ id: 'sum', title: `Jumlahkan ${any.label}`, why: 'Hasilnya satu angka di samping tabel.', input: { kolom: any.c } }, { id: 'average', title: `Rata-rata ${any.label}`, why: 'Hasilnya satu angka di samping tabel.', input: { kolom: any.c } });
  if (group) out.push({ id: 'count-by-group', title: `Hitung jumlah data tiap ${group.label}`, why: 'Hasilnya di sheet baru.', input: { kelompok: group.c } });
  return [...urgent, ...out, ...later];
}

/** Hanya saran yang isiannya lengkap dan lolos pengecekan, jadi tiap saran langsung punya preview. */
export function suggest(c: Ctx, limit = 6): Suggestion[] {
  if (c.n < 1) return [];
  const out: Suggestion[] = [];
  for (const x of ideas(c)) {
    if (out.length >= limit) break;
    const action = actionById(x.id)!, own = x.other ? new Ctx(c.src, c.table, detectTable(c.src, x.other), c.excel, c.today) : c, input = { ...defaults(action, own), ...x.input };
    if (missing(action, input).length || check(action, input, own).some((q) => q.level === 'error')) continue;
    const hole = x.fill && c.table.columns.find((k) => k.name && !k.filled && x.fill!.test(k.name));
    out.push({ action, title: x.title, why: hole && x.id !== 'plus-minus' ? `Hasilnya mengisi kolom ${hole.label} yang masih kosong.` : x.why, input, dest: hole ? { type: 'col', c: hole.c } : { type: 'auto' }, other: x.other ?? '' });
  }
  return out;
}
