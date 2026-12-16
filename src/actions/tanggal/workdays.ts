import { RE, dateCol, serialISO } from '../shared';
import { action } from '../types';

export default action({
  id: 'workdays', category: 'tanggal', label: 'Selisih hari kerja', keywords: ['networkdays', 'hari kerja', 'cuti', 'libur', 'tanpa sabtu minggu'],
  sentence: 'Hitung hari kerja dari {awal} sampai {akhir}. Libur tiap {akhirPekan}, ditambah tanggal {libur}', output: 'column',
  fields: { awal: dateCol('Tanggal awal', RE.start), akhir: dateCol('Tanggal akhir', RE.end), akhirPekan: { kind: 'choice', label: 'Libur mingguan', options: [['1', 'Sabtu dan Minggu'], ['11', 'Minggu saja'], ['16', 'Jumat saja']] }, libur: { kind: 'dates', label: 'Tanggal libur', optional: true } },
  build: (i, c) => { const h = (i.libur as string[]).filter(Boolean).map(serialISO).sort((a, b) => a - b); return { kind: 'column', columns: [{ title: 'Hari kerja', fmt: '0', f: (r) => { const a = c.at(r, i.awal), b = c.at(r, i.akhir); return `=IF(OR(${a}="",${b}=""),"",NETWORKDAYS.INTL(${a},${b},${i.akhirPekan}${h.length ? `,{${h.join(';')}}` : ''}))`; } }] }; },
  explain: (i, c) => `Menghitung hari kerja dari ${c.name(i.awal)} sampai ${c.name(i.akhir)}, termasuk kedua tanggal itu.${i.libur.length ? ` ${i.libur.length} tanggal libur dikurangkan; di rumus tanggalnya ditulis sebagai angka.` : ''}`,
});
