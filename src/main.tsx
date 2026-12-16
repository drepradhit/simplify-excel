import { createGrid } from './grid/univer';
import { loadFonts } from './grid/fonts';
const root = document.getElementById('root')!;
root.style.cssText = 'position:fixed;inset:0';
const noop = () => {};
const grid = createGrid(root, {
  select: noop,
  edit: (p) => console.log('edit', p),
  blocked: () => console.log('blocked'),
  undo: noop,
  redo: noop,
  sheet: noop,
  zoom: noop,
});
const w = new Worker(new URL('./worker/worker.ts', import.meta.url), { type: 'module' });
w.onmessage = async (e) => {
  if (e.data.error) console.error(e.data);
  if (e.data.opened) {
    await loadFonts(e.data.opened.fonts);
    const t = performance.now();
    grid.load(e.data.opened.data);
    console.log('loaded', performance.now() - t, e.data.opened.notices);
    (window as any).ready = true;
  }
};
Object.assign(window, {
  grid,
  open: async (n: string) => {
    (window as any).ready = false;
    w.postMessage({ id: 1, op: 'open', name: n, bytes: new Uint8Array(await (await fetch(`/fixtures/${n}`)).arrayBuffer()) });
  },
});
