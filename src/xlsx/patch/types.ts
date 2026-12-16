export type Scalar = string | number | boolean | null;
/** Gaya sel hasil: menumpang xf yang sudah ada di file, lalu ditimpa seperlunya. */
export interface CellStyle {
  base: number;
  numFmt?: string;
  bold?: boolean;
  fill?: string;
}
export interface SetCell {
  type: 'setCell';
  sheet: string;
  r: number;
  c: number;
  /** Rumus diawali "=", nama fungsi Inggris, pemisah koma. */
  f?: string;
  v?: Scalar;
  style?: CellStyle;
  /** Rentang hasil melebar, hanya untuk rumus dynamic array. */
  spill?: { rows: number; cols: number };
  /** Nilai v sudah dihitung aksi; grid tidak perlu menghitungnya lagi. */
  precomputed?: boolean;
}
export type Patch = SetCell | { type: 'setColumnWidth'; sheet: string; c: number; px: number } | { type: 'addSheet'; name: string };
