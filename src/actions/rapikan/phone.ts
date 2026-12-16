import { RE, anyCol, ifBlank } from '../shared';
import { isBlank } from '../../detect/values';
import { action } from '../types';

export default action({
  id: 'phone', category: 'rapikan', label: 'Samakan format nomor HP (08 atau +62)', keywords: ['nomor telepon', 'wa', 'whatsapp', '62', 'no hp'],
  sentence: 'Samakan {kolom} jadi awalan {awalan}', output: 'column', over: 'kolom',
  fields: { kolom: anyCol('Kolom nomor', RE.phone), awalan: { kind: 'choice', label: 'Awalan', options: [['0', '08'], ['+62', '+62'], ['62', '62 (untuk tautan WhatsApp)']] } },
  build: (i, c) => ({ kind: 'column', columns: [{
    title: `${c.name(i.kolom)} rapi`, fmt: '@', width: 120,
    v: (r) => { const v = c.val(r, i.kolom); if (isBlank(v)) return ''; const d = String(v).replace(/[ \-.()+]/g, ''); return i.awalan + (d.startsWith('62') ? d.slice(2) : d.startsWith('0') ? d.slice(1) : d); },
    f: (r) => { const x = c.at(r, i.kolom), d = ['-', '.', '(', ')', '+'].reduce((a, ch) => `SUBSTITUTE(${a},"${ch}","")`, `SUBSTITUTE(${x}," ","")`); return ifBlank(x, `"${i.awalan}"&IF(LEFT(${d},2)="62",MID(${d},3,20),IF(LEFT(${d},1)="0",MID(${d},2,20),${d}))`); },
  }] }),
  validate: (i, c) => { if (i.kolom === null) return []; const n = c.rows.filter((r) => { const v = c.val(r, i.kolom); return !isBlank(v) && !/^(62|0|8)\d{7,13}$/.test(String(v).replace(/[ \-.()+]/g, '')); }).length; return n ? [{ level: 'warn', field: 'kolom', text: `${n.toLocaleString('id-ID')} isinya tidak mirip nomor HP Indonesia. Cek lagi hasilnya.` }] : []; },
  explain: (i, c) => `Membuang spasi dan tanda baca dari ${c.name(i.kolom)}, lalu mengganti awalannya jadi ${i.awalan === '0' ? '08' : i.awalan}. Hasilnya teks supaya nol di depan tidak hilang.`,
});
