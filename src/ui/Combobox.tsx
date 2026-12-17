import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';
import { Popover } from './Popover';

export interface Option { id: string; label: string; hint?: string; group?: string; search?: string; note?: string }
interface Props {
  label: string; options: Option[]; value: string | string[] | null; onPick: (id: string) => void; text?: string; placeholder: string; inline?: boolean; warn?: boolean; disabled?: boolean;
  onOpen?: () => void; footer?: (close: () => void) => ReactNode; width?: number; empty?: string;
}

/** Dropdown yang bisa diketik. value berupa larik berarti boleh pilih lebih dari satu. */
export function Combobox({ label, options, value, onPick, text, placeholder, inline, warn, disabled, onOpen, footer, width, empty = 'Tidak ada pilihan.' }: Props) {
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [at, setAt] = useState(0);
  const btn = useRef<HTMLButtonElement>(null), list = useRef<HTMLDivElement>(null), id = useId(), multi = Array.isArray(value);
  const chosen = useMemo(() => new Set(multi ? value : value === null ? [] : [value]), [multi, value]);
  const shown = useMemo(() => { const t = q.trim().toLowerCase(); return t ? options.filter((o) => `${o.label} ${o.hint ?? ''} ${o.search ?? ''}`.toLowerCase().includes(t)) : options; }, [options, q]);
  const close = useCallback(() => { setOpen(false); setQ(''); }, []);
  const show = () => { setAt(Math.max(0, options.findIndex((o) => chosen.has(o.id)))); setOpen(true); onOpen?.(); };
  const pick = (o: Option | undefined) => { if (!o) return; onPick(o.id); if (!multi) { close(); btn.current?.focus(); } };
  useEffect(() => { list.current?.querySelector(`[data-i="${at}"]`)?.scrollIntoView({ block: 'nearest' }); }, [at, open]);
  const key = (e: React.KeyboardEvent) => {
    const move = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: shown.length - 1 }[e.key];
    if (move !== undefined && (e.key.startsWith('Arrow') || !q)) { e.preventDefault(); setAt(Math.max(0, Math.min(shown.length - 1, move))); }
    else if (e.key === 'Enter' || (e.key === ' ' && multi && !q)) { e.preventDefault(); pick(shown[at]); }
    else if (e.key === 'Tab') close();
    else if (!withSearch && e.key.length === 1) { const n = shown.length, next = shown.map((_, j) => (at + 1 + j) % n).find((j) => shown[j]!.label.toLowerCase().startsWith(e.key.toLowerCase())); if (next !== undefined) setAt(next); }
  };
  const names = text ?? (options.filter((o) => chosen.has(o.id)).map((o) => o.label).join(', ') || null), withSearch = options.length > 7;
  const listProps = { role: 'listbox', id: `${id}-list`, 'aria-label': label, 'aria-multiselectable': multi || undefined } as const, active = shown.length ? `${id}-${at}` : undefined;
  return (
    <>
      <button ref={btn} type="button" className={`select${inline ? ' inline' : ''}${names ? '' : ' unset'}${warn ? ' warn' : ''}`} disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${names ?? 'belum dipilih'}`}
        onClick={() => (open ? close() : show())} onKeyDown={(e) => { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); show(); } }}>
        <span>{names ?? placeholder}</span><Icon name="down" />
      </button>
      {open && (
        <Popover anchor={btn} onClose={close} width={width}>
          {withSearch && <input className="menu-search" autoFocus role="combobox" aria-expanded aria-controls={`${id}-list`} aria-activedescendant={active} aria-label={`Cari ${label.toLowerCase()}`} placeholder="Ketik untuk mencari" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={key} />}
          <div ref={list} className="menu" {...listProps} {...(withSearch ? {} : { tabIndex: 0, autoFocus: true, 'aria-activedescendant': active, onKeyDown: key, ref: (el: HTMLDivElement | null) => { if (el && !list.current) el.focus(); list.current = el; } })}>
            {shown.map((o, i) => (
              <div key={o.id} role="presentation">
                {o.group && o.group !== shown[i - 1]?.group && <div className="menu-group">{o.group}</div>}
                <div id={`${id}-${i}`} data-i={i} role="option" aria-selected={chosen.has(o.id)} className={`option${i === at ? ' at' : ''}`} onPointerMove={() => i !== at && setAt(i)} onClick={() => pick(o)}>
                  <span className="option-main"><span>{o.label}</span>{o.note && <code>{o.note}</code>}{o.hint && <small>{o.hint}</small>}</span>{chosen.has(o.id) && <Icon name="check" />}
                </div>
              </div>
            ))}
            {!shown.length && <p className="menu-empty">{options.length ? `Tidak ada yang cocok dengan "${q}".` : empty}</p>}
          </div>
          {footer?.(close)}
        </Popover>
      )}
    </>
  );
}
