import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';

interface Props { anchor: RefObject<HTMLElement | null>; onClose: () => void; children: ReactNode; width?: number; label?: string; align?: 'start' | 'end' }
export function Popover({ anchor, onClose, children, width, label, align = 'start' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number; width: number; maxHeight: number } | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const a = anchor.current?.getBoundingClientRect(); if (!a) return;
      const vw = document.documentElement.clientWidth, vh = window.innerHeight, w = Math.min(width ?? Math.max(a.width, 240), vw - 16);
      const left = Math.min(Math.max(8, align === 'end' ? a.right - w : a.left), vw - w - 8), below = vh - a.bottom - 12, above = a.top - 12;
      setPos(below >= 260 || below >= above ? { left, top: a.bottom + 4, width: w, maxHeight: Math.min(360, below) } : { left, bottom: vh - a.top + 4, width: w, maxHeight: Math.min(360, above) });
    };
    place(); window.addEventListener('resize', place); window.addEventListener('scroll', place, true);
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
  }, [anchor, width, align]);
  useEffect(() => {
    const out = (e: PointerEvent) => { const t = e.target as Node; if (!ref.current?.contains(t) && !anchor.current?.contains(t)) onClose(); };
    document.addEventListener('pointerdown', out, true); return () => document.removeEventListener('pointerdown', out, true);
  }, [anchor, onClose]);
  // Belum diposisikan: tembus pandang, bukan visibility hidden, karena elemen tersembunyi menolak fokus
  return createPortal(
    <div ref={ref} className="popover" role={label ? 'dialog' : undefined} aria-label={label} style={pos ?? { opacity: 0, left: 0, top: 0 }} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); anchor.current?.focus(); } }}>{children}</div>,
    document.body,
  );
}
