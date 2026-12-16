const ONES = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
const SCALE = ['', 'ribu', 'juta', 'miliar', 'triliun'];

function below1000(n: number): string {
  if (n < 12) return ONES[n]!;
  if (n < 20) return `${ONES[n - 10]} belas`;
  if (n < 100) return `${ONES[Math.floor(n / 10)]} puluh ${ONES[n % 10]}`.trim();
  return `${n < 200 ? 'seratus' : `${ONES[Math.floor(n / 100)]} ratus`} ${below1000(n % 100)}`.trim();
}

/** null kalau angkanya di luar jangkauan (seribu triliun ke atas). */
export function terbilang(x: number): string | null {
  if (!Number.isFinite(x) || Math.abs(x) >= 1e15) return null;
  const [int, dec] = String(+Math.abs(x).toFixed(2)).split('.') as [string, string?];
  let n = Number(int); const parts: string[] = [];
  for (let k = 0; n > 0; k++, n = Math.floor(n / 1000)) { const g = n % 1000; if (g) parts.unshift(k === 1 && g === 1 ? 'seribu' : `${below1000(g)} ${SCALE[k]}`.trim()); }
  const tail = dec ? ` koma ${[...dec].map((d) => (d === '0' ? 'nol' : ONES[+d])).join(' ')}` : '';
  return `${x < 0 ? 'minus ' : ''}${parts.join(' ') || 'nol'}${tail}`;
}
