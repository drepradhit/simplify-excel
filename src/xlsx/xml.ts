/** Parser XML kecil. DOMParser tidak tersedia di Web Worker, dan sheet besar perlu dibaca tanpa membangun pohon. */

export interface XNode {
  name: string;
  attrs: Record<string, string>;
  children: XNode[];
  text: string;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export function unescapeXml(s: string): string {
  if (!s.includes('&')) return s;
  return s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) =>
    e[0] === '#' ? String.fromCodePoint(e[1]!.toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENTITIES[e] ?? m),
  );
}

export function escapeXml(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

/** Excel menulis karakter kontrol sebagai _xHHHH_. */
export const decodeExcelText = (s: string) =>
  s.includes('_x') ? s.replace(/_x([0-9a-f]{4})_/gi, (_, h: string) => String.fromCharCode(parseInt(h, 16))) : s;
export const encodeExcelText = (s: string) =>
  // eslint-disable-next-line no-control-regex
  escapeXml(
    s
      .replace(/_(?=x[0-9a-f]{4}_)/gi, '_x005F_')
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\r]/g, (c) => `_x${c.charCodeAt(0).toString(16).padStart(4, '0').toUpperCase()}_`),
  );

const local = (n: string) => {
  const i = n.indexOf(':');
  return i < 0 ? n : n.slice(i + 1);
};

/** Nama atribut disimpan tanpa prefix, kecuali `r:` (id relasi) supaya tidak bentrok dengan `id` biasa. */
export function parseAttrs(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  for (let m; (m = re.exec(s));) {
    const n = m[1]!;
    if (n.startsWith('xmlns')) continue;
    out[n.startsWith('r:') ? n : local(n)] = unescapeXml(m[2] ?? m[3] ?? '');
  }
  return out;
}

export interface Handler {
  open(name: string, attrs: string, selfClosing: boolean): void;
  close(name: string): void;
  text?(text: string): void;
}

export function scanXml(xml: string, h: Handler): void {
  let i = 0;
  for (;;) {
    const lt = xml.indexOf('<', i);
    if (lt < 0) return;
    if (lt > i && h.text) h.text(unescapeXml(xml.slice(i, lt)));
    const c = xml.charCodeAt(lt + 1);
    if (c === 33) {
      // <!-- atau <![CDATA[
      if (xml.startsWith('<![CDATA[', lt)) {
        const e = xml.indexOf(']]>', lt);
        h.text?.(xml.slice(lt + 9, e));
        i = e + 3;
        continue;
      }
      const end = xml.startsWith('<!--', lt) ? xml.indexOf('-->', lt) + 3 : xml.indexOf('>', lt) + 1;
      if (end < lt) return;
      i = end;
      continue;
    }
    let gt = xml.indexOf('>', lt);
    if (gt < 0) return;
    if (c === 63) {
      i = gt + 1;
      continue;
    }
    if (c === 47) {
      h.close(local(xml.slice(lt + 2, gt).trim()));
      i = gt + 1;
      continue;
    }
    // `>` boleh muncul di dalam nilai atribut
    while ((xml.slice(lt, gt).match(/"/g)?.length ?? 0) % 2) {
      gt = xml.indexOf('>', gt + 1);
      if (gt < 0) return;
    }
    const self = xml.charCodeAt(gt - 1) === 47;
    const body = xml.slice(lt + 1, self ? gt - 1 : gt);
    const sp = body.search(/\s/);
    const name = local(sp < 0 ? body : body.slice(0, sp));
    h.open(name, sp < 0 ? '' : body.slice(sp), self);
    if (self) h.close(name);
    i = gt + 1;
  }
}

export function parseXml(xml: string): XNode {
  const root: XNode = { name: '#root', attrs: {}, children: [], text: '' };
  const stack = [root];
  scanXml(xml, {
    open(name, attrs) {
      const n: XNode = { name, attrs: parseAttrs(attrs), children: [], text: '' };
      stack.at(-1)!.children.push(n);
      stack.push(n);
    },
    close() {
      if (stack.length > 1) stack.pop();
    },
    text(t) {
      stack.at(-1)!.text += t;
    },
  });
  return root.children[0] ?? root;
}

export const child = (n: XNode | undefined, ...path: string[]): XNode | undefined =>
  path.reduce<XNode | undefined>((a, p) => a?.children.find((c) => c.name === p), n);
export const childrenOf = (n: XNode | undefined, name: string): XNode[] => n?.children.filter((c) => c.name === name) ?? [];
export function descendants(n: XNode | undefined, name: string): XNode[] {
  const out: XNode[] = [];
  const walk = (x: XNode) =>
    x.children.forEach((c) => {
      if (c.name === name) out.push(c);
      walk(c);
    });
  if (n) walk(n);
  return out;
}
export const bool = (v: string | undefined, dflt = false) => (v === undefined ? dflt : v === '1' || v === 'true');
