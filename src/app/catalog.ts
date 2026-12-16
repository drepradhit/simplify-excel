import { useSyncExternalStore } from 'react';
import { ACTIONS, CATEGORIES } from '../actions';
import type { ActionDef } from '../actions/types';

export interface Catalog { groups: { id: string; label: string; section: string }[]; actions: ActionDef[]; ready: boolean }
const base = Object.entries(CATEGORIES).map(([id, label]) => ({ id, label, section: 'Pekerjaan umum' }));
let catalog: Catalog = { groups: base, actions: ACTIONS, ready: false };
const listeners = new Set<() => void>();
let asked = false;
/** Daftar 500-an fungsi dimuat setelah layar tampil supaya halaman awal tetap ringan. */
export function loadFunctions() {
  if (asked) return; asked = true;
  void import('../functions').then(({ FUNCTION_GROUPS, FUNCTION_ACTIONS }) => { catalog = { groups: [...base, ...FUNCTION_GROUPS.map((g) => ({ ...g, section: 'Semua fungsi Excel' }))], actions: [...ACTIONS, ...FUNCTION_ACTIONS], ready: true }; listeners.forEach((f) => f()); }).catch(() => { asked = false; });
}
export const useCatalog = () => useSyncExternalStore((f) => (listeners.add(f), () => listeners.delete(f)), () => catalog);
