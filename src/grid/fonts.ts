import type { Notice } from '../xlsx/read/convert';

const files = import.meta.glob<string>(
  '/node_modules/@fontsource/{carlito,arimo,tinos,cousine}/files/*-latin-{400,700}-{normal,italic}.woff2',
  { query: '?url', import: 'default', eager: true },
);
/** Pengganti yang lebar hurufnya sama persis, jadi tata letak tidak bergeser. */
const SAME_WIDTH: Record<string, string> = {
  calibri: 'carlito',
  arial: 'arimo',
  helvetica: 'arimo',
  'times new roman': 'tinos',
  'courier new': 'cousine',
};
const fallbackFor = (name: string) =>
  /times|serif|cambria|georgia|garamond|book|roman|palatino/i.test(name) && !/sans/i.test(name)
    ? 'tinos'
    : /courier|mono|consolas/i.test(name)
      ? 'cousine'
      : /calibri|aptos|candara|corbel/i.test(name)
        ? 'carlito'
        : 'arimo';
const done = new Set<string>();

/** Pakai font di perangkat kalau ada. Kalau tidak, daftarkan pengganti dengan nama font aslinya. */
export async function loadFonts(names: string[]): Promise<Notice[]> {
  const notices: Notice[] = [];
  await Promise.all(
    names.map(async (name) => {
      const key = name.toLowerCase(),
        repl = SAME_WIDTH[key] ?? fallbackFor(name);
      if (!done.has(key)) {
        try {
          await new FontFace('probe', `local("${name.replace(/["\\]/g, '')}")`).load();
          done.add(key);
          return;
        } catch {
          /* tidak terpasang */
        }
        await Promise.all(
          [400, 700].flatMap((w) =>
            ['normal', 'italic'].map(async (style) => {
              const url = files[`/node_modules/@fontsource/${repl}/files/${repl}-latin-${w}-${style}.woff2`];
              if (!url) return;
              const f = new FontFace(name, `url(${url})`, { weight: String(w), style });
              // Gagal mengambil font tidak boleh menggagalkan buka file
              await f.load().then(() => document.fonts.add(f), () => undefined);
            }),
          ),
        );
        done.add(key);
        missing.add(key);
      }
      if (missing.has(key) && !SAME_WIDTH[key])
        notices.push({
          element: `Font ${name}`,
          sheet: '',
          where: '',
          detail: 'Tidak ada di perangkat ini, jadi tampil dengan font pengganti. Di file hasil fontnya tetap.',
        });
    }),
  );
  return notices;
}
const missing = new Set<string>();
