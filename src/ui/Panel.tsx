import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Suggestion } from '../actions/suggest';
import { loadFunctions, useCatalog } from '../app/catalog';
import { search } from '../app/search';
import { again, announce, applyPreview, cancelPick, chooseAction, fix, importSecond, isPreviewSheet, leaveTask, outputOf, pickDest, setDest, setExcel, setSep, setSource, suggestions, takeSuggestion, useSession, type State } from '../app/session';
import type { ActionDef } from '../actions/types';
import { localizeFormula } from '../xlsx/formula';
import { a1 } from '../xlsx/ref';
import { Combobox } from './Combobox';
import { FieldControl } from './fields';
import { Icon } from './icons';
import { Popover } from './Popover';

const sentenceOf = (a: ActionDef, s: State) => (typeof a.sentence === 'function' ? a.sentence(s.input) : a.sentence);

function Search({ onPick }: { onPick: (a: ActionDef) => void }) {
  const { actions } = useCatalog(), [q, setQ] = useState(''), [at, setAt] = useState(0), [open, setOpen] = useState(false), box = useRef<HTMLInputElement>(null), id = useId();
  const hits = useMemo(() => search(actions, q), [actions, q]);
  const pick = (a?: ActionDef) => { if (!a) return; onPick(a); setQ(''); setOpen(false); };
  return (
    <div className="search">
      <Icon name="search" />
      <input ref={box} type="search" role="combobox" aria-expanded={open && !!q} aria-controls={id} aria-activedescendant={hits[at] && open ? `${id}-${at}` : undefined} aria-label="Cari pekerjaan atau nama fungsi" placeholder="Cari, misalnya nilai akhir" value={q}
        onFocus={() => { loadFunctions(); setOpen(true); }} onChange={(e) => { setQ(e.target.value); setAt(0); setOpen(true); }}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(0, Math.min(hits.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))); } else if (e.key === 'Enter') pick(hits[at]); else if (e.key === 'Escape') { setQ(''); setOpen(false); } }} />
      {open && q.trim() && (
        <Popover anchor={box} onClose={() => setOpen(false)} width={296}>
          <div className="menu" role="listbox" id={id} aria-label="Hasil pencarian">
            {hits.map((a, i) => <div key={a.id} id={`${id}-${i}`} role="option" aria-selected={i === at} className={`option${i === at ? ' at' : ''}`} onPointerMove={() => i !== at && setAt(i)} onClick={() => pick(a)}><span className="option-main"><span>{a.label}</span>{a.fn && <code>{a.fn.name}</code>}</span></div>)}
            {!hits.length && <p className="menu-empty">Tidak ada yang cocok dengan "{q}". Coba kata lain, misalnya total, gabung, atau tanggal.</p>}
          </div>
        </Popover>
      )}
    </div>
  );
}

function Sentence({ action }: { action: ActionDef }) {
  const s = useSession(), text = sentenceOf(action, s), live = !!s.table;
  const visible = (k: string) => { const f = action.fields[k]; return !!f && (!f.when || f.when(s.input)); };
  const used = new Set([...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!)), rest = Object.keys(action.fields).filter((k) => !used.has(k) && visible(k));
  // Isian berbaris sudah menutup kalimatnya sendiri
  const last = /\{(\w+)\}$/.exec(text)?.[1], block = !!last && ['conds', 'levels', 'pairs', 'dates', 'weights'].includes(action.fields[last]!.kind);
  const place = live && outputOf(action) !== 'sheet' && action.id !== 'total-row' && <Destination action={action} />;
  return (
    <>
      {text && <div className="sentence">
        {text.split(/(\{\w+\})/).map((part, i) => { const k = /^\{(\w+)\}$/.exec(part)?.[1]; if (!k) return <span key={i}>{part}</span>; if (!visible(k)) return null; return live && k in s.input ? <FieldControl key={i} name={k} field={action.fields[k]!} /> : <b key={i} className="blank">{action.fields[k]!.label.toLowerCase()}</b>; })}
        {place && <>{block ? '' : '. '}{place}</>}
      </div>}
      {live && rest.length > 0 && <div className="params">{rest.map((k) => { const f = action.fields[k]!; return <div className="param" key={k}><span className="param-label">{f.label}{f.optional && <small> boleh kosong</small>}</span>{k in s.input && <FieldControl name={k} field={f} />}</div>; })}</div>}
      {!text && place && <div className="sentence">{place}</div>}
    </>
  );
}
function Destination({ action }: { action: ActionDef }) {
  const { dest, input, table } = useSession(), picking = dest.type === 'cell';
  const options = outputOf(action) === 'column' ? [{ id: 'auto', label: 'kolom baru di kanan' }, ...(table?.columns ?? []).filter((k) => k.name && !k.filled).map((k) => ({ id: `col ${k.c}`, label: `kolom ${k.label}`, hint: 'masih kosong' })), ...(action.over && input[action.over] !== null ? [{ id: 'over', label: 'kolom asalnya', hint: 'isi lamanya diganti' }] : [])] : [{ id: 'auto', label: 'samping tabel' }, { id: 'sheet', label: 'sheet baru' }, { id: 'cell', label: 'sel pilihan', hint: 'klik satu sel kosong di grid' }];
  if (options.length < 2) return <span>Hasilnya di <b className="fixed">kolom baru</b>.</span>;
  return (
    <span className="place">Taruh di <Combobox inline label="Tempat hasil" placeholder="pilih tempat" options={options} value={dest.type === 'col' ? `col ${dest.c}` : dest.type} text={picking ? `sel ${a1((dest as { r: number }).r, (dest as { c: number }).c)}` : undefined}
      onPick={(id) => { if (id === 'cell') pickDest(); else if (id.startsWith('col ')) setDest({ type: 'col', c: +id.slice(4) }); else setDest({ type: id } as typeof dest); }} />.</span>
  );
}

function Issues() {
  const { issues } = useSession();
  return issues.length ? (
    <ul className="issues">{issues.map((x, i) => <li key={i} className={x.level} role={x.level === 'error' ? 'alert' : undefined}><span>{x.text}</span>{x.fixes && <span className="fixes">{x.fixes.map((f) => <button type="button" className="btn small" key={f.label} onClick={() => void fix(f)}>{f.label}</button>)}</span>}</li>)}</ul>
  ) : null;
}

function Formula() {
  const s = useSession(), P = s.preview!, [copied, setCopied] = useState(false), shown = [...new Set(P.plan.formulas)].slice(0, 3), more = new Set(P.plan.formulas).size - shown.length;
  const texts = shown.map((f) => localizeFormula(f, s.sep));
  const copy = async () => { await navigator.clipboard.writeText(texts[0]!); setCopied(true); announce('Rumus disalin.'); setTimeout(() => setCopied(false), 2000); };
  return (
    <details className="formula">
      <summary><Icon name="down" />Rumus yang dipakai</summary>
      <p>{P.explain}</p>
      {texts.map((f) => <code key={f} className="code">{f}</code>)}
      {more > 0 && <p className="muted">{more.toLocaleString('id-ID')} rumus lain polanya sama, cuma beda baris atau kolom.</p>}
      {P.plan.values && <p className="muted">Hasilnya ditulis sebagai nilai, jadi tidak ikut berubah kalau data asalnya diubah.</p>}
      {texts.length > 0 && <div className="formula-tools">
        <button type="button" className="btn small" onClick={() => void copy()}>{copied ? 'Tersalin' : 'Salin rumus'}</button>
        <span>Pemisah <Combobox inline label="Pemisah rumus" placeholder="" options={[{ id: ';', label: ';', hint: 'Excel dengan setelan Indonesia' }, { id: ',', label: ',', hint: 'Excel dengan setelan Inggris' }]} value={s.sep} onPick={(x) => setSep(x as ';')} /></span>
      </div>}
    </details>
  );
}

function Ideas({ items, title }: { items: Suggestion[]; title: string }) {
  return (
    <section className="ideas" aria-label={title}>
      <h2>{title}</h2>
      <ul>{items.map((x) => <li key={x.title}><button type="button" onClick={() => takeSuggestion(x)}><b>{x.title}</b><small>{x.why}</small></button></li>)}</ul>
    </section>
  );
}

export function Panel({ onClose }: { onClose: () => void }) {
  const s = useSession(), { groups, actions } = useCatalog(), [cat, setCat] = useState<string | null>(null), { action } = s;
  useEffect(() => { if (action) setCat(action.category); }, [action]);
  useEffect(() => { const t = setTimeout(loadFunctions, 1500); return () => clearTimeout(t); }, []);
  const sheets = s.sheets.filter((x) => !x.hidden && !isPreviewSheet(x.name)), waiting = s.missing.length && action ? action.fields[s.armed && s.missing.includes(s.armed) ? s.armed : s.missing[0]!] : null;
  const noTable = !s.table;
  // Dihitung ulang hanya saat isi tabelnya berubah atau pekerjaannya selesai, karena seluruh kolom dibaca
  const ideas = useMemo(() => (action && !s.applied ? [] : suggestions()), [s.table, s.sheets, action, s.applied]);
  return (
    <aside className="panel" aria-label="Pilih pekerjaan">
      <div className="panel-scroll">
        <div className="panel-top"><Search onPick={chooseAction} /><button type="button" className="icon-btn" aria-label="Tutup panel" title="Tutup panel" onClick={onClose}><Icon name="panel" /></button></div>
        <div className="picker"><span id="lbl-cat">Kategori</span><Combobox label="Kategori" placeholder="Pilih kategori" options={groups.map((g) => ({ id: g.id, label: g.label, group: g.section }))} value={cat} onOpen={loadFunctions} onPick={(id) => { setCat(id); if (action?.category !== id) chooseAction(null); }} /></div>
        <div className="picker"><span>Mau ngapain</span><Combobox label="Mau ngapain" placeholder={cat ? 'Pilih pekerjaan' : 'Pilih kategori dulu'} disabled={!cat} options={actions.filter((a) => a.category === cat).map((a) => ({ id: a.id, label: a.label, note: a.fn?.name, hint: a.fn?.limited, search: a.keywords.join(' ') }))} value={action?.id ?? null} onPick={(id) => chooseAction(actions.find((a) => a.id === id)!)} /></div>

        {action ? (
          <section className="work" aria-live="off">
            {s.table && <button type="button" className="link back" onClick={leaveTask}>Lihat saran</button>}
            <h1>{action.label}</h1>
            {action.fn && <p className="fn-name"><code>{action.fn.name}</code>{action.minExcel && +action.minExcel > 2007 && <span> tersedia mulai Excel {action.minExcel}</span>}</p>}
            {action.fn?.about && <p className="fn-about">{action.fn.about}{action.fn.example && <span className="muted"> Contoh: <code>{localizeFormula(action.fn.example, s.sep)}</code> hasilnya <code>{action.fn.result!.replace('.', s.sep === ';' ? ',' : '.')}</code></span>}</p>}
            {action.fn?.limited ? <p className="note">Belum bisa dipakai di sini: {action.fn.limited}. Kalau rumus ini sudah ada di filemu, isinya tetap aman dan nilai terakhirnya tetap tampil.</p> : s.applied ? (
              <div className="applied"><p>{s.applied}</p><p className="muted">{s.undone ? 'Mau diubah dulu? Isian yang tadi masih tersimpan.' : 'Filenya siap di-download, atau lanjut ke pekerjaan lain.'}</p><button type="button" className="btn" onClick={again}>{s.undone ? 'Buka isiannya lagi' : 'Pakai lagi'}</button>{!s.undone && ideas.length > 0 && <Ideas title="Lanjut ke" items={ideas.slice(0, 3)} />}</div>
            ) : (
              <>
                {sheets.length > 1 && !Object.values(action.fields).some((f) => f.kind === 'sheets') && <p className="source">Data dari sheet <Combobox inline label="Sheet sumber" placeholder="pilih sheet" options={sheets.map((x) => ({ id: x.name, label: x.name }))} value={s.source} onPick={setSource} /></p>}
                <Sentence action={action} />
                {s.table && Object.values(action.fields).some((f) => f.kind === 'col' && f.area) && <p className="source">Mau sebagian saja? Blok selnya di grid. Kalau sel kosong di ujungnya ikut diblok, hasilnya ditaruh di situ.</p>}
                {noTable && <p className="note">Sheet ini kosong. Pilih sheet lain di bawah grid.</p>}
                {s.pick && <div className="pick" role="group" aria-label="Pilih sheet"><p>Ambil sheet mana dari {s.pick.name}?</p>{s.pick.tables.map((t) => <button type="button" className="btn small" key={t.sheet} onClick={() => void importSecond(t.sheet)}>{t.sheet} <small>{t.rows.toLocaleString('id-ID')} baris</small></button>)}<button type="button" className="link" onClick={cancelPick}>Tidak jadi</button></div>}
                <Issues />
                {s.problem && <p className="issues-one" role="alert">{s.problem}</p>}
                {s.preview && (
                  <div className="result"><p><b>Preview di {s.preview.plan.where}.</b> {s.preview.summary}</p>{s.preview.plan.truncated && <p className="muted">{s.preview.plan.truncated}</p>}<Formula /></div>
                )}
              </>
            )}
            {!action.fn?.limited && <p className="version">Excel yang dipakai <Combobox inline label="Excel yang dipakai" placeholder="" options={[{ id: 'old', label: 'versi lama', hint: '2016 dan 2019. Rumusnya juga jalan di versi baru' }, { id: 'new', label: '365 atau 2021', hint: 'Rumus lebih pendek, tapi error di versi lama' }]} value={s.excel} onPick={(x) => setExcel(x as 'old')} /></p>}
          </section>
        ) : (
          <div className="work">{ideas.length > 0 ? <Ideas title={`Saran untuk sheet ${s.source}`} items={ideas} /> : <p className="start">{noTable ? 'Sheet ini kosong. Pilih sheet lain di bawah grid.' : 'Belum ada saran untuk sheet ini. Pilih kategorinya di atas, atau ketik yang kamu cari.'}</p>}{ideas.length > 0 && <p className="start">Yang diklik tampil dulu sebagai preview, filemu belum berubah. Kalau yang kamu cari tidak ada di sini, pakai pencarian atau kategori di atas.</p>}</div>
        )}
      </div>
      {action && !s.applied && !action.fn?.limited && (
        <div className="panel-foot">
          <button type="button" className="btn primary wide" disabled={!s.preview || s.busy} onClick={() => void applyPreview()}>Terapkan</button>
          <p className="foot-note">{s.busy ? 'Menghitung preview' : s.armed === '@dest' && s.dest.type !== 'cell' ? 'Klik satu sel kosong di grid buat tempat hasilnya.' : s.preview ? 'Filemu belum berubah sampai kamu klik Terapkan.' : waiting ? `Isi dulu: ${waiting.label.toLowerCase()}.${waiting.kind === 'col' || waiting.kind === 'cols' ? ' Bisa juga klik judul kolomnya di grid.' : ''}` : 'Perbaiki dulu yang ditandai di atas.'}</p>
        </div>
      )}
    </aside>
  );
}
