import { COLS, ROWS, BELL_COL } from "../types";
import type { Page, Cursor } from "../types";

export function emptyPage(): Page {
  return { rows: [""] };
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

function padTo(s: string, len: number): string {
  if (s.length >= len) return s;
  return s + " ".repeat(len - s.length);
}

export function insertChar(
  page: Page,
  cursor: Cursor,
  ch: string
): AdvanceResult {
  const events: AdvanceEvent[] = [];
  const rows = page.rows.slice();
  let { row, col } = cursor;

  // Ensure the current row exists
  while (rows.length <= row) rows.push("");

  // Get current row (pad to column width so we can write anywhere)
  let current = rows[row];
  if (col > current.length) current = padTo(current, col);

  // Insert/overwrite the character at col
  current = current.substring(0, col) + ch + current.substring(col + 1);
  // Soft-mode: no visual "strike-over"; truncate to COLS just in case
  if (current.length > COLS) current = current.substring(0, COLS);
  rows[row] = current;

  col += 1;

  // Ring the bell when crossing BELL_COL
  if (cursor.col < BELL_COL && col === BELL_COL) {
    events.push({ kind: "bell" });
  }

  // Hard wrap at COLS
  if (col >= COLS) {
    col = 0;
    row += 1;
  }

  // Sound for the character typed
  if (ch === " ") events.unshift({ kind: "space" });
  else events.unshift({ kind: "tap" });

  // Check for page complete
  if (row >= ROWS) {
    events.push({ kind: "page-complete" });
    const completedPage: Page = { rows };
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
    page: { rows },
    cursor: { row, col },
    events,
  };
}

export function newLine(page: Page, cursor: Cursor): AdvanceResult {
  const events: AdvanceEvent[] = [{ kind: "return" }];
  const rows = page.rows.slice();
  let { row } = cursor;

  row += 1;

  // Ensure rows exist
  while (rows.length <= row && row < ROWS) rows.push("");

  if (row >= ROWS) {
    events.push({ kind: "page-complete" });
    const completedPage: Page = { rows };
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
    page: { rows },
    cursor: { row, col: 0 },
    events,
  };
}

export function backspace(page: Page, cursor: Cursor): AdvanceResult {
  const events: AdvanceEvent[] = [];
  const rows = page.rows.slice();
  let { row, col } = cursor;

  if (col > 0) {
    // Erase char before cursor in current row
    const current = rows[row] ?? "";
    // Drop the char at col-1 but preserve anything to the right (soft mode)
    rows[row] = current.substring(0, col - 1) + current.substring(col);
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
    page: { rows },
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
