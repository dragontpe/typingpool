export const COLS = 75;
export const ROWS = 55;
export const BELL_COL = 67;

export type Page = {
  rows: string[]; // each row is <= COLS chars long, space-padded on write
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
