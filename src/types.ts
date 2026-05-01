export const COLS = 75;
export const ROWS = 55;
export const BELL_COL = 67;

export type RibbonColor = "black" | "red";

export type LineSpacing = 1 | 1.5 | 2;
export const LINE_SPACINGS: LineSpacing[] = [1, 1.5, 2];

export function rowsFor(spacing: LineSpacing = 1): number {
  return Math.floor(ROWS / spacing);
}

export const PAPER_STOCKS = [
  { id: "plain", label: "Plain", file: null, swatch: "#f5efdf" },
  { id: "white", label: "White", file: "white.jpg", swatch: "#e8e6e0" },
  { id: "offwhite", label: "Off-White", file: "offwhite.jpg", swatch: "#ede8da" },
  { id: "beige", label: "Beige", file: "beige.jpg", swatch: "#d8c9a8" },
  { id: "yellow", label: "Yellow", file: "yellow.jpg", swatch: "#e0c96a" },
  { id: "orange", label: "Orange", file: "orange.jpg", swatch: "#d6883a" },
  { id: "red", label: "Red", file: "red.jpg", swatch: "#b84a3c" },
  { id: "purple", label: "Purple", file: "purple.jpg", swatch: "#8a6098" },
  { id: "blue", label: "Blue", file: "blue.jpg", swatch: "#6a8cb0" },
  { id: "green", label: "Green", file: "green.jpg", swatch: "#6a9a6a" },
  { id: "gray", label: "Gray", file: "gray.jpg", swatch: "#9a9890" },
] as const;

export type PaperStockId = (typeof PAPER_STOCKS)[number]["id"];

export type Page = {
  rows: string[]; // each row is <= COLS chars long, space-padded on write
  // Parallel to rows. Each char is "k" (black), "r" (red), or " " (unwritten/padding).
  // Optional for back-compat with pre-ribbon sessions — treat missing as all black.
  colorRows?: string[];
};

export type Cursor = {
  row: number;
  col: number;
};

export type Session = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  wordCount: number;
  completedPages: Page[];
  currentPage: Page;
  cursor: Cursor;
  // Current ribbon lever position. Missing = "black" for back-compat.
  ribbonColor?: RibbonColor;
  // Paper texture. Missing = "plain" for back-compat.
  paperStock?: PaperStockId;
  // Line spacing lever (1 / 1.5 / 2). Missing = 1 for back-compat.
  lineSpacing?: LineSpacing;
  // Typewriter font id from src/fonts.ts. Missing = "special-elite".
  fontId?: string;
};

export type View =
  | { kind: "launcher" }
  | { kind: "typing"; sessionId: string }
  | { kind: "about" };

export type SessionSummary = {
  id: string;
  name: string;
  updatedAt: number;
  wordCount: number;
  pageCount: number;
};

export type SoundName =
  | "tap"
  | "space"
  | "return"
  | "dink"
  | "chime"
  | "ping"
  | "roll_up"
  | "roll_down";
