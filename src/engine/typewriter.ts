import { COLS, ROWS, BELL_COL } from "../types";
import type { Page, Cursor, RibbonColor } from "../types";

const COLOR_EMPTY = " ";

export function emptyPage(): Page {
  return { rows: [""], colorRows: [""] };
}

export type AdvanceResult = {
  page: Page;
  cursor: Cursor;
  events: AdvanceEvent[];
  completedPage?: Page; // if the page filled up and needs to move to the stack
  newPage?: Page; // the replacement page when completedPage is set
};

export type AdvanceEvent =
  | { kind: "tap" }
  | { kind: "space" }
  | { kind: "return" }
  | { kind: "bell" }
  | { kind: "dink" }
  | { kind: "page-complete" };

function writeAt(row: string, col: number, ch: string, pad: string): string {
  const padded = row.length >= col ? row : row + pad.repeat(col - row.length);
  return padded.substring(0, col) + ch + padded.substring(col + 1);
}

function eraseAt(row: string, col: number): string {
  if (col < 0 || col >= row.length) return row;
  return row.substring(0, col) + row.substring(col + 1);
}

function ensureColorRows(page: Page): string[] {
  const cr = page.colorRows ? page.colorRows.slice() : [];
  while (cr.length < page.rows.length) cr.push("");
  return cr;
}

function colorTag(color: RibbonColor | undefined): string {
  return color === "red" ? "r" : "k";
}

export function insertChar(
  page: Page,
  cursor: Cursor,
  ch: string,
  color: RibbonColor = "black",
  rowsPerPage: number = ROWS
): AdvanceResult {
  const events: AdvanceEvent[] = [];
  const rows = page.rows.slice();
  const colorRows = ensureColorRows(page);
  const { row, col: startCol } = cursor;
  let col = startCol;

  // Hard right-margin stop — like a real typewriter carriage.
  // The cursor cannot advance past COLS; user must press Return to continue.
  // Ring the bell each time they bonk against the margin.
  if (col >= COLS) {
    events.push({ kind: "bell" });
    return {
      page: { rows, colorRows },
      cursor: { row, col },
      events,
    };
  }

  // Ensure the current row exists in both buffers
  while (rows.length <= row) rows.push("");
  while (colorRows.length <= row) colorRows.push("");

  // Write char + matching color tag at col
  rows[row] = writeAt(rows[row] ?? "", col, ch, " ");
  colorRows[row] = writeAt(colorRows[row] ?? "", col, colorTag(color), COLOR_EMPTY);

  // Soft-mode: truncate to COLS just in case
  if (rows[row].length > COLS) rows[row] = rows[row].substring(0, COLS);
  if (colorRows[row].length > COLS) colorRows[row] = colorRows[row].substring(0, COLS);

  col += 1;

  // Ring the bell when crossing BELL_COL (warning bell, before margin)
  if (startCol < BELL_COL && col === BELL_COL) {
    events.push({ kind: "bell" });
  }

  // Sound for the character typed
  if (ch === " ") events.unshift({ kind: "space" });
  else events.unshift({ kind: "tap" });

  // Check for page complete
  if (row >= rowsPerPage) {
    events.push({ kind: "page-complete" });
    const completedPage: Page = { rows, colorRows };
    const newPage = emptyPage();
    return {
      page: newPage,
      cursor: { row: 0, col: 0 },
      events,
      completedPage,
      newPage,
    };
  }

  return {
    page: { rows, colorRows },
    cursor: { row, col },
    events,
  };
}

export function newLine(
  page: Page,
  cursor: Cursor,
  rowsPerPage: number = ROWS
): AdvanceResult {
  const events: AdvanceEvent[] = [{ kind: "return" }];
  const rows = page.rows.slice();
  const colorRows = ensureColorRows(page);
  let { row } = cursor;

  row += 1;

  // Ensure rows exist in both buffers
  while (rows.length <= row && row < rowsPerPage) rows.push("");
  while (colorRows.length <= row && row < rowsPerPage) colorRows.push("");

  if (row >= rowsPerPage) {
    events.push({ kind: "page-complete" });
    const completedPage: Page = { rows, colorRows };
    const newPage = emptyPage();
    return {
      page: newPage,
      cursor: { row: 0, col: 0 },
      events,
      completedPage,
      newPage,
    };
  }

  return {
    page: { rows, colorRows },
    cursor: { row, col: 0 },
    events,
  };
}

export function backspace(page: Page, cursor: Cursor): AdvanceResult {
  const events: AdvanceEvent[] = [];
  const rows = page.rows.slice();
  const colorRows = ensureColorRows(page);
  let { row, col } = cursor;

  if (col > 0) {
    // Erase char before cursor in current row
    rows[row] = eraseAt(rows[row] ?? "", col - 1);
    colorRows[row] = eraseAt(colorRows[row] ?? "", col - 1);
    col -= 1;
    events.push({ kind: "dink" });
  } else if (row > 0) {
    // Move up to end of previous row
    row -= 1;
    col = rows[row]?.length ?? 0;
    events.push({ kind: "dink" });
  } else {
    // At start of page — nothing to erase
  }

  return {
    page: { rows, colorRows },
    cursor: { row, col },
    events,
  };
}

export function countWords(page: Page): number {
  return page.rows
    .join(" ")
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

export function pageToPlainText(page: Page): string {
  // Trim trailing whitespace on each row, preserve blank lines.
  return page.rows.map((r) => r.replace(/\s+$/, "")).join("\n");
}

export function sessionToPlainText(
  completed: Page[],
  current: Page
): string {
  const all = [...completed, current];
  return all.map(pageToPlainText).join("\n\n---\n\n");
}
