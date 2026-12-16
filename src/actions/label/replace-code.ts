import type { Pair } from '../types';
import { literal, str } from '../ctx';
import { RE, anyCol, ifBlank, text } from '../shared';
import { keyOf } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'replace-code', category: 'label', label: 'Ganti kode jadi keterangan', keywords: ['switch', 'mapping', 'kode', 'ubah kode', 'choose'],
  sentence: 'Ganti isi {kolom} dengan keterangan: {pasangan}', output: 'column',
  fields: { kolom: anyCol('Kolom kode', RE.code), pasangan: { kind: 'pairs', label: 'Kode dan keterangan' } },
  validate: (i, c) => { if (i.kolom === null) return []; const known = new Set((i.pasangan as Pair[]).map((p) => keyOf(literal(p.from, c.col(i.kolom).type).js))), left = c.unique(i.kolom).filter((x) => !known.has(keyOf(x.v))); return left.length ? [{ level: 'warn', field: 'pasangan', text: `${left.length} kode belum punya keterangan, jadi ditulis apa adanya: ${left.slice(0, 4).map((x) => text(x.v)).join(', ')}${left.length > 4 ? ', dan lainnya' : ''}.` }] : []; },
  build: (i, c) => {
    const P = (i.pasangan as Pair[]).map((p) => [literal(p.from, c.col(i.kolom).type).f, str(p.to)] as const);
    return { kind: 'column', columns: [{ title: `Keterangan ${c.name(i.kolom)}`, f: (r) => { const x = c.at(r, i.kolom); return ifBlank(x, c.modern ? `SWITCH(${x},${P.map((p) => p.join(',')).join(',')},${x})` : P.reduceRight((acc, p) => `IF(${x}=${p[0]},${p[1]},${acc})`, x)); } }] };
  },
  explain: (i, c) => `Mengganti ${c.name(i.kolom)} sesuai daftar yang kamu isi. Kode yang tidak ada di daftar dibiarkan.`,
});
