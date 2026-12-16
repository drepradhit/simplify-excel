import { ifBlank, numCol } from '../shared';
import { action } from '../types';

export default action({
  id: 'round', category: 'hitung', label: 'Bulatkan angka (biasa, ke atas, ke bawah)', keywords: ['round', 'roundup', 'rounddown', 'pembulatan', 'desimal'],
  sentence: 'Bulatkan {kolom} {cara} sampai {digit} angka di belakang koma', output: 'column', over: 'kolom',
  fields: { kolom: numCol('Kolom angka'), cara: { kind: 'choice', label: 'Cara membulatkan', options: [['ROUND', 'seperti biasa'], ['ROUNDUP', 'ke atas'], ['ROUNDDOWN', 'ke bawah']] }, digit: { kind: 'num', label: 'Angka di belakang koma', value: 0, min: -9, max: 9, int: true } },
  build: (i, c) => {
    const v = (r: number) => { const x = c.val(r, i.kolom); if (typeof x !== 'number') return x; const p = 10 ** i.digit, a = +(Math.abs(x) * p).toPrecision(15); return (Math.sign(x) * (i.cara === 'ROUND' ? Math.round(a) : i.cara === 'ROUNDUP' ? Math.ceil(a) : Math.floor(a))) / p || 0; };
    return { kind: 'column', columns: [{ title: `${c.name(i.kolom)} dibulatkan`, fmt: i.digit > 0 ? `#,##0.${'0'.repeat(i.digit)}` : (c.col(i.kolom).fmt?.replace(/\.0+/, '') ?? '#,##0'), v, f: (r) => ifBlank(c.at(r, i.kolom), `${i.cara}(${c.at(r, i.kolom)},${i.digit})`) }] };
  },
  explain: (i, c) => `Membulatkan ${c.name(i.kolom)} ${i.cara === 'ROUND' ? 'ke angka terdekat' : i.cara === 'ROUNDUP' ? 'menjauhi nol' : 'mendekati nol'}, ${i.digit} angka di belakang koma.`,
});
