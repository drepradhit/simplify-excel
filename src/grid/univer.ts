import {
  createUniver,
  greenTheme,
  LocaleType,
  type ICellData,
  type IStyleData,
  type IWorkbookData,
  type IWorksheetData,
} from '@univerjs/presets';
import { UniverSheetsCorePreset, CalculationMode } from '@univerjs/preset-sheets-core';
import { UniverSheetsConditionalFormattingPreset } from '@univerjs/preset-sheets-conditional-formatting';
import { UniverSheetsDataValidationPreset } from '@univerjs/preset-sheets-data-validation';
import { UniverSheetsDrawingPreset } from '@univerjs/preset-sheets-drawing';
import { UniverSheetsHyperLinkPreset } from '@univerjs/preset-sheets-hyper-link';
import { UniverSheetsNotePreset } from '@univerjs/preset-sheets-note';
import { FormulaDataModel } from '@univerjs/engine-formula';
import { EDITOR_ACTIVATED, IContextService, IUniverInstanceService, LifecycleService, LifecycleStages } from '@univerjs/core';
import { SheetInterceptorService, SheetsSelectionsService, INTERCEPTOR_POINT } from '@univerjs/sheets';
import { CellAlertManagerService, IEditorBridgeService } from '@univerjs/sheets-ui';
import { DISABLE_AUTO_FOCUS_KEY } from '@univerjs/ui';
import { SheetsNoteModel } from '@univerjs/sheets-note';
import core from '@univerjs/preset-sheets-core/locales/id-ID';
import cf from '@univerjs/preset-sheets-conditional-formatting/locales/id-ID';
import dv from '@univerjs/preset-sheets-data-validation/locales/id-ID';
import drawing from '@univerjs/preset-sheets-drawing/locales/id-ID';
import link from '@univerjs/preset-sheets-hyper-link/locales/id-ID';
import note from '@univerjs/preset-sheets-note/locales/id-ID';
import '@univerjs/preset-sheets-core/lib/index.css';
import '@univerjs/preset-sheets-conditional-formatting/lib/index.css';
import '@univerjs/preset-sheets-data-validation/lib/index.css';
import '@univerjs/preset-sheets-drawing/lib/index.css';
import '@univerjs/preset-sheets-hyper-link/lib/index.css';
import '@univerjs/preset-sheets-note/lib/index.css';
import { fixEngine } from './engine-fixes';
import type { CellStyle, Patch, Scalar, SetCell } from '../xlsx/patch/types';
import { colName } from '../xlsx/ref';

export interface Selection {
  sheet: string;
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  wholeColumn: boolean;
}
export interface GridEvents {
  select(s: Selection): void;
  edit(patches: Patch[], inverse: Inverse): void;
  blocked(): void;
  undo(): void;
  redo(): void;
  sheet(name: string): void;
  zoom(ratio: number): void;
}
type Matrix = Record<number, Record<number, ICellData | null>>;
/** Yang dibutuhkan untuk mengembalikan grid ke keadaan sebelum patch. */
export interface Inverse {
  cells: Map<string, Matrix>;
  sheets: string[];
  widths: { sheet: string; c: number; px: number }[];
}

const UNIT = 'book';
const ALLOWED =
  /^(sheet\.mutation\.(set-range-values|set-worksheet-col-width|set-worksheet-row-auto-height|set-worksheet-active)|formula\.mutation|data-validation\.mutation\.update-.*status)/;

/** Nama warna di format angka, misalnya [Red], dibaca Univer dari tema. Excel memakai warna murni. */
const excelTheme = {
  ...greenTheme,
  ...Object.fromEntries(
    Object.entries({ red: '#FF0000', blue: '#0000FF', green: '#00FF00', yellow: '#FFFF00', cyan: '#00FFFF', magenta: '#FF00FF' }).map(
      ([k, c]) => [k, { ...(greenTheme as unknown as Record<string, object>)[k], 500: c }],
    ),
  ),
} as typeof greenTheme;

export function createGrid(container: HTMLElement, on: GridEvents) {
  const { univer, univerAPI: api } = createUniver({
    locale: LocaleType.ID_ID,
    theme: excelTheme,
    darkMode: false,
    locales: { [LocaleType.ID_ID]: Object.assign({}, core, cf, dv, drawing, link, note) },
    presets: [
      UniverSheetsCorePreset({
        container,
        header: false,
        toolbar: false,
        footer: false,
        formulaBar: false,
        contextMenu: false,
        disableAutoFocus: true,
        formula: { initialFormulaComputing: CalculationMode.NO_CALCULATION },
        sheets: { disableForceStringAlert: true, disableForceStringMark: true },
      }),
      UniverSheetsConditionalFormattingPreset(),
      UniverSheetsDataValidationPreset({ showEditOnDropdown: false, showSearchOnDropdown: false }),
      UniverSheetsDrawingPreset(),
      // Rumus HYPERLINK() di file orang lain bisa berisi alamat javascript:
      UniverSheetsHyperLinkPreset({
        urlHandler: { navigateToOtherWebsite: (url) => void (/^(https?:|mailto:)/i.test(url) && window.open(url, '_blank', 'noopener,noreferrer')) },
      }),
      UniverSheetsNotePreset(),
    ],
  });
  let internal = 0,
    loaded = false;
  const marks: { dispose(): void }[] = [];
  const injector = univer.__getInjector();
  // Dengan fokus otomatis mati, ketikan di sel ikut diabaikan. Jadi hanya dimatikan selama fokus ada di luar grid
  const autoFocus = (off: boolean) => injector.get(IContextService).setContextValue(DISABLE_AUTO_FOCUS_KEY, off);
  container.addEventListener('focusin', () => autoFocus(false));
  container.addEventListener('focusout', () => autoFocus(true));
  const quiet = <T>(fn: () => T): T => {
    internal++;
    try {
      return fn();
    } finally {
      internal--;
    }
  };
  // getActiveWorkbook merakit objek baru tiap dipanggil. Terasa saat membaca ratusan ribu sel
  let book: ReturnType<typeof api.getActiveWorkbook> = null;
  const wb = () => (book ??= api.getActiveWorkbook())!;
  const snap = () => wb().getWorkbook().getSnapshot();
  const sheetByName = (n: string) => Object.values(snap().sheets).find((s) => s.name === n) as IWorksheetData | undefined;
  const styleOf = (s: ICellData['s']): IStyleData => (typeof s === 'string' ? snap().styles[s] : s) ?? {};

  // Tombol filter hanya gambar: menyaring di sini tidak akan ikut ke file hasil
  // Layanannya baru terdaftar setelah workbook pertama dibuat
  let drawsFilters = false;
  const drawFilterButtons = () =>
    drawsFilters ||
    ((drawsFilters = true),
    hideInvalidMarks(),
    listenSelection(),
    fixEngine(injector),
    // Excel tidak menampilkan keterangan error waktu kursor lewat di atas sel
    (injector.get(CellAlertManagerService).showAlert = () => undefined),
    injector.get(SheetInterceptorService).intercept(INTERCEPTOR_POINT.CELL_CONTENT, {
      priority: 50,
      handler(cell, _pos, next) {
        if (!cell) return next(cell);
        if (cell.custom?.shown !== undefined) cell = { ...cell, v: cell.custom.shown };
        else if (cell.t === 2 && typeof cell.v === 'number' && !Number.isInteger(cell.v) && !styleOf(cell.s).n) {
          const v = fitGeneral(cell.v, _pos.worksheet.getColumnWidth(_pos.col), styleOf(cell.s).fs ?? 11);
          // Angka berformat sudah memakai koma desimal, jadi yang tanpa format harus sama
          cell = {
            ...cell,
            v: String(v)
              .replace('.', ',')
              .replace(/e([+-])(\d+)$/, (_, sign, n) => `E${sign}${n.padStart(2, '0')}`),
          };
        }
        if (!cell.custom?.fb) return next(cell);
        return next({
          ...cell,
          customRender: [
            ...(cell.customRender ?? []),
            {
              zIndex: 20,
              drawWith(ctx, info) {
                const { endX, endY } = info.primaryWithCoord,
                  s = 15,
                  x = endX - s - 2,
                  y = endY - s - 2;
                ctx.save();
                ctx.fillStyle = '#FFFFFF';
                ctx.strokeStyle = '#A6A6A6';
                ctx.lineWidth = 1;
                ctx.fillRect(x, y, s, s);
                ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
                ctx.fillStyle = '#444444';
                ctx.beginPath();
                ctx.moveTo(x + 4, y + 6);
                ctx.lineTo(x + 11, y + 6);
                ctx.lineTo(x + 7.5, y + 10);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              },
            },
          ],
        });
      },
    }));

  // Event.SelectionChanged milik facade tidak pernah terkirim untuk workbook yang dibuat belakangan
  const listenSelection = () =>
    injector.get(SheetsSelectionsService).selectionChanged$.subscribe((selections) => {
      const r = selections?.at(-1)?.range;
      if (!r || !loaded || internal) return;
      const ws = wb().getActiveSheet().getSheet();
      on.select({
        sheet: ws.getName(),
        r1: r.startRow,
        c1: r.startColumn,
        r2: Math.min(r.endRow, ws.getRowCount() - 1),
        c2: r.endColumn,
        wholeColumn: r.startRow === 0 && r.endRow >= ws.getRowCount() - 1,
      });
    });

  // Excel tidak menandai sel yang melanggar validasi; segitiga merah di Excel berarti catatan
  const hideInvalidMarks = () =>
    injector.get(SheetInterceptorService).intercept(INTERCEPTOR_POINT.CELL_CONTENT, {
      // Tepat setelah plugin validasi (9); yang lebih rendah tidak selalu ikut dipanggil
      priority: 8.5,
      handler(value, pos, next) {
        const cell = next(value);
        if (cell?.markers?.tr && !injector.get(SheetsNoteModel).getNote(pos.unitId, pos.subUnitId, { row: pos.row, col: pos.col })) {
          const { tr: _, ...markers } = cell.markers;
          return { ...cell, markers };
        }
        return cell;
      },
    });

  let before: { sheet: string; cells: Matrix } | null = null,
    widthBefore: { sheet: string; c: number; px: number }[] = [];
  const nameOf = (id: string) => snap().sheets[id]?.name ?? '';
  // Riwayat bawaan Univer tidak tahu hasil Terapkan, jadi semua undo dan redo di grid dialihkan ke riwayat aplikasi.
  // Keduanya punya event sendiri dan tidak pernah lewat BeforeCommandExecute. Saat mengetik di sel, undo tetap milik teksnya
  // Klik dobel membuka kolom ketik tanpa mengubah apa pun. Selama belum ada yang diketik, undo tetap milik riwayat file
  const open = () => injector.get(IContextService).getContextValue(EDITOR_ACTIVATED);
  const editing = () => open() && injector.get(IEditorBridgeService).getEditorDirty();
  const ours = (run: () => void) => (e: { cancel?: boolean }) => {
    if (!loaded || editing()) return;
    e.cancel = true;
    run();
  };
  api.addEvent(api.Event.BeforeUndo, ours(on.undo));
  api.addEvent(api.Event.BeforeRedo, ours(on.redo));
  api.addEvent(api.Event.BeforeCommandExecute, (e) => {
    if (internal || !loaded) return;
    const { id } = e;
    const p = e.params as any;
    const opt = e.options as any;
    if (!/^(sheet|data-validation|sheets?-?\w*)\.(mutation)\./.test(id) || p?.unitId !== UNIT) return;
    if (opt?.fromFormula || (opt?.onlyLocal && id !== 'sheet.mutation.set-range-values')) return;
    if (!ALLOWED.test(id)) {
      if (/^sheet\.mutation\./.test(id)) {
        e.cancel = true;
        on.blocked();
      }
      return;
    }
    if (id === 'sheet.mutation.set-range-values') {
      const sh = snap().sheets[p.subUnitId];
      const old: Matrix = {};
      before = { sheet: nameOf(p.subUnitId), cells: old };
      for (const r in p.cellValue)
        for (const c in p.cellValue[r]) {
          const cell = p.cellValue[r][c];
          (old[+r] ??= {})[+c] = structuredClone(sh?.cellData?.[+r]?.[+c] ?? null);
          // Dari editan user hanya isi dan format angka yang ikut ke file, jadi gaya lain tidak ditampilkan
          if (cell && 's' in cell) {
            const n = styleOf(cell.s).n;
            const cur = styleOf(sh?.cellData?.[+r]?.[+c]?.s);
            if (n && n.pattern !== cur.n?.pattern) cell.s = { ...cur, n };
            else delete cell.s;
          }
          if (cell && 'custom' in cell) delete cell.custom;
        }
    }
    if (id === 'sheet.mutation.set-worksheet-col-width') {
      const ws = snap().sheets[p.subUnitId]!;
      widthBefore = (p.ranges as { startColumn: number; endColumn: number }[]).flatMap((r) =>
        Array.from({ length: r.endColumn - r.startColumn + 1 }, (_, i) => ({
          sheet: ws.name!,
          c: r.startColumn + i,
          px: ws.columnData?.[r.startColumn + i]?.w ?? ws.defaultColumnWidth!,
        })),
      );
    }
  });
  api.addEvent(api.Event.CommandExecuted, (e) => {
    const { id } = e,
      p = e.params as any;
    if (id === 'sheet.operation.set-worksheet-active') {
      on.sheet(nameOf(p.subUnitId));
      return;
    }
    if (id === 'sheet.operation.set-zoom-ratio') {
      on.zoom(p.zoomRatio);
      return;
    }
    if (internal || !loaded || p?.unitId !== UNIT || (e.options as any)?.fromFormula) return;
    if (id === 'sheet.mutation.set-range-values' && before) {
      const { sheet, cells } = before;
      before = null;
      const now = sheetByName(sheet);
      const patches: Patch[] = [];
      for (const r in cells)
        for (const c in cells[r]) {
          const x = now?.cellData?.[+r]?.[+c],
            old = cells[+r]![+c];
          if (x?.v === old?.v && x?.f === old?.f) continue;
          const base = xfOf(old?.s),
            n = styleOf(x?.s).n?.pattern,
            numFmt = n !== styleOf(old?.s).n?.pattern ? n : undefined;
          patches.push({
            type: 'setCell',
            sheet,
            r: +r,
            c: +c,
            ...(x?.f ? { f: x.f } : {}),
            v: scalarOf(x),
            ...(numFmt ? { style: { base, numFmt } } : {}),
          });
        }
      if (patches.length) on.edit(patches, { cells: new Map([[sheet, cells]]), sheets: [], widths: [] });
    }
    if (id === 'sheet.mutation.set-worksheet-col-width' && widthBefore.length) {
      const w = widthBefore;
      widthBefore = [];
      const ws = sheetByName(w[0]!.sheet)!;
      on.edit(
        w.map((x) => ({ type: 'setColumnWidth' as const, sheet: x.sheet, c: x.c, px: ws.columnData?.[x.c]?.w ?? x.px })),
        { cells: new Map(), sheets: [], widths: w },
      );
    }
  });
  const toStyle = (s: CellStyle): IStyleData => ({
    ...(snap().styles[`x${s.base}`] ?? {}),
    ...(s.numFmt ? { n: { pattern: s.numFmt } } : {}),
    ...(s.bold === undefined ? {} : { bl: s.bold ? 1 : 0 }),
    ...(s.fill ? { bg: { rgb: s.fill } } : {}),
  });
  const toCell = (p: SetCell): ICellData | null => {
    const v = p.v ?? null;
    const cell: ICellData = {};
    if (p.style) cell.s = toStyle(p.style);
    if (p.f && !p.precomputed) cell.f = p.f;
    else cell.f = null;
    if (p.f && p.precomputed) cell.custom = { f: p.f };
    if (v === null) {
      cell.v = null;
      if (!p.f && !p.style) return { v: null, f: null, p: null };
    } else {
      cell.v = typeof v === 'boolean' ? (v ? 1 : 0) : v;
      cell.t = typeof v === 'number' ? 2 : typeof v === 'boolean' ? 3 : 1;
    }
    cell.p = null;
    return cell;
  };

  const self = {
    api,
    /** Sedang mengetik di dalam sel. */
    editing,
    /** Tutup kolom ketik yang terbuka tanpa isi baru. */
    async stopEditing() { if (open() && !editing()) await api.getActiveWorkbook()?.abortEditingAsync(); },
    load(data: IWorkbookData) {
      self.clearMarks();
      loaded = false;
      quiet(() => {
        if (api.getActiveWorkbook()) api.disposeUnit(UNIT);
        book = null;
        api.createWorkbook(data);
        drawFilterButtons();
        // disableAutoFocus juga mematikan ini. Tanpa fokus unit, pintasan papan ketik di grid tidak jalan
        injector.get(IUniverInstanceService).focusUnit(UNIT);
      });
      loaded = true;
      const a = wb().getActiveSheet();
      on.sheet(a.getSheetName());
      on.zoom(a.getZoom());
      // File pertama baru digambar Univer 300 ms kemudian. Klik sebelum itu hilang
      return injector.get(LifecycleService).onStage(LifecycleStages.Rendered);
    },
    unload() {
      loaded = false;
      self.clearMarks();
      if (api.getActiveWorkbook()) quiet(() => api.disposeUnit(UNIT));
    },
    setLocale(l: 'id' | 'en') {
      quiet(() => wb().setNumfmtLocal(l));
    },
    sheets() {
      const s = snap();
      return s.sheetOrder.map((id) => s.sheets[id]!).map((x) => ({ name: x.name!, hidden: !!x.hidden, color: x.tabColor || '' }));
    },
    data: (name: string) => sheetByName(name),
    styleOf,
    activate(name: string) {
      quiet(() => {
        const s = wb().getSheetByName(name);
        if (s) wb().setActiveSheet(s);
      });
    },
    active: () => wb().getActiveSheet().getSheetName(),
    zoom(r: number) {
      quiet(() => wb().getActiveSheet().zoom(r));
    },
    reveal(sheet: string, r: number, c: number) {
      self.activate(sheet);
      // Baris dan kolom terakhir di layar biasanya terpotong, jadi belum dihitung terlihat
      const v = wb().getActiveSheet().getVisibleRange();
      if (v && r >= v.startRow && r < v.endRow && c >= v.startColumn && c < v.endColumn) return;
      wb()
        .getActiveSheet()
        .scrollToCell(Math.max(0, r - 2), Math.max(0, c - 4));
    },
    /** Terapkan patch ke grid saja. File asli tidak disentuh. */
    async apply(patches: Patch[]): Promise<Inverse> {
      const inv: Inverse = { cells: new Map(), sheets: [], widths: [] };
      const bySheet = new Map<string, SetCell[]>();
      let calc = false;
      for (const p of patches)
        if (p.type === 'setCell') {
          let a = bySheet.get(p.sheet);
          if (!a) bySheet.set(p.sheet, (a = []));
          a.push(p);
          if (p.f && !p.precomputed) calc = true;
        }
      const wait = calc ? api.getFormula().onCalculationResultApplied(600000) : null;
      quiet(() => {
        for (const p of patches)
          if (p.type === 'addSheet') {
            const cells = bySheet.get(p.name) ?? [];
            bySheet.delete(p.name);
            const cellData: Matrix = {};
            let R = 0,
              C = 0;
            for (const x of cells) {
              (cellData[x.r] ??= {})[x.c] = toCell(x);
              R = Math.max(R, x.r);
              C = Math.max(C, x.c);
            }
            const columnData: Record<number, { w: number }> = {};
            for (const q of patches) if (q.type === 'setColumnWidth' && q.sheet === p.name) columnData[q.c] = { w: q.px };
            wb().insertSheet(p.name, {
              sheet: {
                id: `n${Date.now().toString(36)}${inv.sheets.length}`,
                name: p.name,
                cellData: cellData as IWorksheetData['cellData'],
                columnData,
                rowCount: R + 60,
                columnCount: Math.max(26, C + 8),
                defaultColumnWidth: 64,
                defaultRowHeight: 20,
                gridlinesColor: '#D9D9D9',
                defaultStyle: { ...(snap().styles.x0 ?? {}) },
              } as Partial<IWorksheetData>,
            });
            inv.sheets.push(p.name);
            if (cells.some((x) => x.f && !x.precomputed))
              api.executeCommand('formula.mutation.set-trigger-formula-calculation-start', { dirtyRanges: [], forceCalculation: false });
          }
        for (const [name, cells] of bySheet) {
          const ws = sheetByName(name)!;
          const old: Matrix = {},
            next: Matrix = {};
          for (const x of cells) {
            (old[x.r] ??= {})[x.c] = structuredClone(ws.cellData?.[x.r]?.[x.c] ?? null);
            (next[x.r] ??= {})[x.c] = toCell(x);
          }
          inv.cells.set(name, old);
          const maxC = cells.reduce((m, x) => Math.max(m, x.c), 0),
            maxR = cells.reduce((m, x) => Math.max(m, x.r), 0),
            fs = wb().getSheetByName(name)!;
          if (maxC >= ws.columnCount) fs.setColumnCount(maxC + 4);
          if (maxR >= ws.rowCount) fs.setRowCount(maxR + 10);
          api.syncExecuteCommand('sheet.mutation.set-range-values', { unitId: UNIT, subUnitId: ws.id, cellValue: next });
        }
        for (const p of patches)
          if (p.type === 'setColumnWidth' && !inv.sheets.includes(p.sheet)) {
            const ws = sheetByName(p.sheet)!;
            inv.widths.push({ sheet: p.sheet, c: p.c, px: ws.columnData?.[p.c]?.w ?? ws.defaultColumnWidth });
            setWidth(ws.id, p.c, p.px);
          }
      });
      await wait?.catch(() => undefined);
      return inv;
    },
    revert(inv: Inverse) {
      quiet(() => {
        for (const [name, cells] of inv.cells) {
          const ws = sheetByName(name);
          if (!ws) continue;
          const restore: Matrix = {};
          for (const r in cells)
            for (const c in cells[r])
              (restore[+r] ??= {})[+c] = cells[+r]![+c] ? { p: null, f: null, v: null, custom: null, ...cells[+r]![+c] } : null;
          api.syncExecuteCommand('sheet.mutation.set-range-values', { unitId: UNIT, subUnitId: ws.id, cellValue: restore });
        }
        for (const w of inv.widths) {
          const ws = sheetByName(w.sheet);
          if (ws) setWidth(ws.id, w.c, w.px);
        }
        for (const n of inv.sheets) {
          const s = wb().getSheetByName(n);
          if (s) wb().deleteSheet(s);
        }
      });
    },
    value(sheet: string, r: number, c: number): Scalar {
      const s = wb().getSheetByName(sheet);
      if (!s) return null;
      // HYPERLINK() disimpan mesin sebagai rich text
      const rich = sheetByName(sheet)?.cellData?.[r]?.[c]?.p?.body?.dataStream;
      return (s.getRange(r, c).getValue() as Scalar) ?? rich?.replace(/\r\n$/, '') ?? null;
    },
    /** Ukuran hasil melebar dari rumus dynamic array di sel ini. */
    spill(sheet: string, r: number, c: number): { rows: number; cols: number } | null {
      const id = sheetByName(sheet)?.id;
      const x = id && injector.get(FormulaDataModel).getArrayFormulaRange()?.[UNIT]?.[id]?.[r]?.[c];
      return x ? { rows: x.endRow - x.startRow + 1, cols: x.endColumn - x.startColumn + 1 } : null;
    },
    /** Nilai sel hasil melebar disimpan mesin di luar data sheet. */
    arrayCells(sheet: string): Record<number, Record<number, ICellData | null>> | null {
      const id = sheetByName(sheet)?.id;
      const x = id && (injector.get(FormulaDataModel).getArrayFormulaCellData() as any)?.[UNIT]?.[id];
      return x && Object.keys(x).length ? x : null;
    },
    mark(ranges: { sheet: string; r1: number; c1: number; r2: number; c2: number }[]) {
      self.clearMarks();
      const act = self.active();
      for (const x of ranges)
        if (x.sheet === act)
          marks.push(
            wb()
              .getActiveSheet()
              .getRange(x.r1, x.c1, x.r2 - x.r1 + 1, x.c2 - x.c1 + 1)
              .highlight({ stroke: '#107C41', strokeWidth: 1, fill: 'rgba(16,124,65,0.10)' }),
          );
    },
    clearMarks() {
      marks.splice(0).forEach((m) => {
        try {
          m.dispose();
        } catch {
          /* sheet sudah dihapus */
        }
      });
    },
    columnLabel: colName,
    dispose() {
      univer.dispose();
    },
  };
  function setWidth(subUnitId: string, c: number, px: number) {
    api.syncExecuteCommand('sheet.mutation.set-worksheet-col-width', {
      unitId: UNIT,
      subUnitId,
      ranges: [{ startRow: 0, endRow: 0, startColumn: c, endColumn: c }],
      colWidth: px,
    });
  }
  return self;
}
export type Grid = ReturnType<typeof createGrid>;

export const xfOf = (s: ICellData['s']): number => (typeof s === 'string' ? +(/^x(\d+)/.exec(s)?.[1] ?? 0) : 0);
export const scalarOf = (x: ICellData | null | undefined): Scalar =>
  x?.v === undefined || x.v === null ? null : x.t === 3 ? !!+x.v || x.v === true : x.v;

/** Format General membuang desimal sampai angkanya muat, sebelum beralih ke notasi ilmiah. */
export function fitGeneral(v: number, width: number, pt: number): number {
  const room = Math.floor((width - 8) / (((pt * 4) / 3) * 0.507));
  const int = String(Math.trunc(Math.abs(v))).length + (v < 0 ? 1 : 0);
  const digits = Math.min(10 - int, room - int - 1);
  return digits >= 0 && int <= room && Math.abs(v) >= 1e-4 ? +v.toFixed(digits) : v;
}
