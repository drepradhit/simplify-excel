import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { APP_NAME, DISCLAIMER, PRIVACY } from '../app/config';
import { attachGrid, cellInfo, download, goToSheet, isPreviewSheet, openFile, preloadGrid, redo, setOverride, setZoom, undo, useSession } from '../app/session';
import { display } from '../detect/table';
import { localizeFormula } from '../xlsx/formula';
import { ACCEPT, pickFile } from './fields';
import { Icon } from './icons';
import { Panel } from './Panel';
import { Popover } from './Popover';

const choose = () => pickFile(ACCEPT, (f) => void openFile(f));

function Header({ panel, onPanel }: { panel: boolean; onPanel: () => void }) {
  const s = useSession(), [info, setInfo] = useState(false), btn = useRef<HTMLButtonElement>(null), ready = s.step === 'ready';
  const main = ready && (s.undo !== null) && !s.preview;
  return (
    <header className="header">
      {!panel && <button type="button" className="icon-btn" aria-label="Buka panel" title="Buka panel" onClick={onPanel}><Icon name="panel" /></button>}
      <img className="logo-full" src="/logo-full.svg" alt={APP_NAME} width="140" height="24" /><img className="logo-mark" src="/logo-mark.svg" alt={APP_NAME} width="24" height="24" />
      {s.file && <span className="file" title={s.file.name}>{s.file.name}</span>}
      <div className="header-actions">
        {s.file && s.step !== 'loading' && <button type="button" className="btn quiet wide-only" onClick={choose}>Ganti file</button>}
        <button type="button" className="btn quiet" disabled={!s.undo} title={s.undo ? `Batalkan: ${s.undo}` : undefined} onClick={() => void undo()} aria-label="Batalkan"><Icon name="undo" /><span>Batalkan</span></button>
        <button type="button" className="btn quiet" disabled={!s.redo} title={s.redo ? `Ulangi: ${s.redo}` : undefined} onClick={() => void redo()} aria-label="Ulangi"><Icon name="redo" /><span>Ulangi</span></button>
        <button type="button" className={`btn${main ? ' primary' : ''}`} disabled={!ready || s.saving} onClick={() => void download()}>{s.saving ? 'Menyiapkan' : 'Download'}</button>
        <button ref={btn} type="button" className="icon-btn" aria-label="Info" aria-expanded={info} onClick={() => setInfo(!info)}><Icon name="info" /></button>
        {info && <Popover anchor={btn} onClose={() => setInfo(false)} width={300} align="end" label="Info"><div className="popover-body"><p>{DISCLAIMER}</p><p>{PRIVACY} Setelah halaman ini terbuka, filemu tetap bisa diproses tanpa internet.</p><p>File hasil dibuat dari salinan file asli. Grafik, gambar, macro, dan pengaturan lain tidak diutak-atik.</p>{s.file && <button type="button" className="btn narrow-only" onClick={choose}>Ganti file</button>}</div></Popover>}
      </div>
    </header>
  );
}

function FormulaBar() {
  useSession(); const c = cellInfo(), s = useSession();
  return <div className="formula-bar"><span className="name-box">{c?.ref ?? ''}</span><code title={c?.f || undefined}>{c ? (c.f ? localizeFormula(c.f, s.sep) : display(c.v, undefined)) : ''}</code></div>;
}

function Empty({ over }: { over: boolean }) {
  const s = useSession(), [n, of] = s.progress;
  return (
    <div className={`empty${over ? ' over' : ''}`}>
      {s.step === 'loading' ? (
        <div className="empty-box" role="status"><p className="lead">{n ? `Membaca sheet ${n} dari ${of}` : 'Membuka file'}</p><progress max={Math.max(1, of)} value={n || undefined} aria-label="Kemajuan membaca file" />{s.file && s.file.size > 5e6 && <p className="muted">File ini besar, jadi perlu waktu lebih lama.</p>}</div>
      ) : s.step === 'error' ? (
        <div className="empty-box" role="alert"><p className="lead">{s.error!.title}</p><p>{s.error!.help}</p><button type="button" className="btn primary" onClick={choose}>Pilih file lain</button></div>
      ) : (
        <div className="empty-box"><p className="lead">{over ? 'Lepas filenya di sini' : 'Taruh file Excel di sini'}</p><button type="button" className="btn primary" onClick={choose}>Pilih file</button><p className="muted">{PRIVACY}</p></div>
      )}
    </div>
  );
}

function TableInfo() {
  const { table: t } = useSession(), [open, setOpen] = useState(false), btn = useRef<HTMLButtonElement>(null), close = useCallback(() => setOpen(false), []); if (!t) return <span className="status-text">Sheet kosong</span>;
  const rows = Math.max(0, t.r2 - t.r1 + 1), num = (label: string, value: number, key: 'header' | 'last') => <label>{label}<input key={value} type="number" min={1} defaultValue={value + 1} onBlur={(e) => { const v = +e.target.value - 1; if (Number.isInteger(v) && v >= 0 && v !== value) setOverride(key === 'header' ? { header: v } : { header: t.header, last: Math.max(v, t.header) }); }} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} /></label>;
  return (
    <>
      <button ref={btn} type="button" className="status-btn" aria-expanded={open} onClick={() => setOpen(!open)}>Header: baris {t.header + 1}<span aria-hidden="true"> · </span>{rows.toLocaleString('id-ID')} baris</button>
      {open && <Popover anchor={btn} onClose={close} width={280} align="end" label="Batas tabel"><div className="popover-body"><p>Tebakan batas tabel di sheet {t.sheet}. Betulkan kalau salah.</p>{num('Baris judul kolom', t.header, 'header')}{num('Baris data terakhir', t.r2, 'last')}{t.totals > 0 && <p className="muted">{t.totals} baris total di bawahnya tidak ikut dihitung.</p>}{t.manual && <button type="button" className="btn small" onClick={() => setOverride(null)}>Pakai tebakan otomatis</button>}</div></Popover>}
    </>
  );
}
function Notices() {
  const { notices } = useSession(), [open, setOpen] = useState(false), btn = useRef<HTMLButtonElement>(null); if (!notices.length) return null;
  return (
    <>
      <button ref={btn} type="button" className="status-btn" aria-expanded={open} onClick={() => setOpen(!open)}>{notices.length} hal tampil berbeda dari Excel</button>
      {open && <Popover anchor={btn} onClose={() => setOpen(false)} width={340} align="end" label="Beda tampilan"><div className="popover-body"><p>Cuma tampilan di sini yang beda. Di file hasil, semuanya tetap seperti aslinya.</p><ul className="notices">{notices.map((n, i) => <li key={i}><b>{n.element}</b>{(n.sheet || n.where) && <span className="muted"> {[n.sheet && `sheet ${n.sheet}`, n.where].filter(Boolean).join(', ')}</span>}<br />{n.detail}</li>)}</ul></div></Popover>}
    </>
  );
}
function StatusBar() {
  const s = useSession(), tabs = useRef<HTMLDivElement>(null);
  useEffect(() => { tabs.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [s.active, s.sheets]);
  const visible = s.sheets.filter((x) => !x.hidden);
  return (
    <footer className="status">
      <div className="tabs" role="tablist" aria-label="Sheet" ref={tabs} onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const i = visible.findIndex((x) => x.name === s.active), n = visible[i + d]; if (n) { goToSheet(n.name); requestAnimationFrame(() => (tabs.current?.querySelector('[aria-selected="true"]') as HTMLElement)?.focus()); } }}>
        {s.step === 'ready' && visible.map((x) => <button type="button" role="tab" key={x.name} aria-selected={x.name === s.active} tabIndex={x.name === s.active ? 0 : -1} className={isPreviewSheet(x.name) ? 'new' : ''} style={x.color ? { boxShadow: `inset 0 -2px ${x.color}` } : undefined} onClick={() => goToSheet(x.name)}>{x.name}{isPreviewSheet(x.name) && <small> preview</small>}</button>)}
      </div>
      {s.status && s.step === 'ready' && <Message text={s.status} />}
      {s.step === 'ready' && <div className="status-right"><Notices /><TableInfo /><span className="zoom"><button type="button" className="icon-btn" aria-label="Perkecil" onClick={() => setZoom(s.zoom - 0.1)}><Icon name="minus" /></button><span>{Math.round(s.zoom * 100)}%</span><button type="button" className="icon-btn" aria-label="Perbesar" onClick={() => setZoom(s.zoom + 0.1)}><Icon name="plus" /></button></span></div>}
    </footer>
  );
}

export function App() {
  const s = useSession(), [panel, setPanel] = useState(true), [over, setOver] = useState(false), depth = useRef(0);
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (s.dirty) e.preventDefault(); };
    window.addEventListener('beforeunload', leave); return () => window.removeEventListener('beforeunload', leave);
  }, [s.dirty]);
  useEffect(() => {
    const idle = window.setTimeout(preloadGrid, 800);
    const key = (e: KeyboardEvent) => { if (!(e.metaKey || e.ctrlKey) || (e.target as HTMLElement).closest?.('input,textarea,[contenteditable],.grid')) return; const k = e.key.toLowerCase(); if (k === 'z' || k === 'y') { e.preventDefault(); void (k === 'y' || e.shiftKey ? redo() : undo()); } };
    window.addEventListener('keydown', key); return () => { clearTimeout(idle); window.removeEventListener('keydown', key); };
  }, []);
  const hasFile = (e: DragEvent) => e.dataTransfer.types.includes('Files');
  return (
    <div className={`app${panel ? '' : ' no-panel'}`} onDragEnter={(e) => { if (hasFile(e)) { depth.current++; setOver(true); } }} onDragLeave={() => { if (--depth.current <= 0) { depth.current = 0; setOver(false); } }} onDragOver={(e) => hasFile(e) && e.preventDefault()} onDrop={(e) => { if (!hasFile(e)) return; e.preventDefault(); depth.current = 0; setOver(false); const f = e.dataTransfer.files[0]; if (f) void openFile(f); }}>
      <Header panel={panel} onPanel={() => setPanel(true)} />
      {panel && <Panel onClose={() => setPanel(false)} />}
      <main className="sheet" aria-label="Isi file">
        <FormulaBar />
        <div className="grid-wrap"><div className="grid" ref={attachGrid} />{(s.step !== 'ready' || over) && <Empty over={over} />}</div>
      </main>
      <StatusBar />
      <div className="sr-only" aria-live="polite">{s.status}</div>
    </div>
  );
}
/** Pesan singkat di baris bawah, hilang sendiri. Salinan untuk pembaca layar ada di aria-live. */
function Message({ text }: { text: string }) { const [on, setOn] = useState(true); useEffect(() => { setOn(true); const t = setTimeout(() => setOn(false), 6000); return () => clearTimeout(t); }, [text]); return on ? <div className="message" aria-hidden="true">{text}</div> : null; }
