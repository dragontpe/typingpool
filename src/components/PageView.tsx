import type { Page, Cursor } from "../types";
import { ROWS } from "../types";

type Props = {
  page: Page;
  cursor?: Cursor;
  pageNumber?: number;
  isCompleted?: boolean;
};

export function PageView({ page, cursor, pageNumber, isCompleted }: Props) {
  // Produce ROWS lines, padding shorter pages with empty rows so paper shows full length
  const rows: string[] = [];
  for (let i = 0; i < ROWS; i++) {
    rows.push(page.rows[i] ?? "");
  }

  return (
    <div className={`paper ${isCompleted ? "paper-completed" : ""}`}>
      <div className="paper-inner">
        {rows.map((r, i) => (
          <div key={i} className="paper-row" data-row={i}>
            <span className="paper-text">
              {renderRow(r, i, cursor)}
            </span>
          </div>
        ))}
      </div>
      {pageNumber !== undefined && (
        <div className="paper-pagenum">— {pageNumber} —</div>
      )}
    </div>
  );
}

function renderRow(
  text: string,
  rowIndex: number,
  cursor?: Cursor
): React.ReactNode {
  if (!cursor || cursor.row !== rowIndex) {
    // Render as plain text with a non-breaking space guarantee for blank rows
    return text.length > 0 ? text : "\u00A0";
  }
  // Cursor is on this row. Split at cursor.col.
  const before = text.substring(0, cursor.col);
  const after = text.substring(cursor.col);
  return (
    <>
      {before}
      <span className="cursor" aria-hidden="true" />
      {after || "\u00A0"}
    </>
  );
}
