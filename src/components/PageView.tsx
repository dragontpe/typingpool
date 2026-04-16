import type { Page, Cursor, PaperStockId, LineSpacing } from "../types";
import { PAPER_STOCKS, rowsFor } from "../types";

type Props = {
  page: Page;
  cursor?: Cursor;
  pageNumber?: number;
  isCompleted?: boolean;
  paperStock?: PaperStockId;
  lineSpacing?: LineSpacing;
};

const BASE_ROW_HEIGHT = 24;

export function PageView({
  page,
  cursor,
  pageNumber,
  isCompleted,
  paperStock,
  lineSpacing,
}: Props) {
  const spacing = lineSpacing ?? 1;
  const effectiveRows = rowsFor(spacing);

  const rows: string[] = [];
  const colorRows: string[] = [];
  for (let i = 0; i < effectiveRows; i++) {
    rows.push(page.rows[i] ?? "");
    colorRows.push(page.colorRows?.[i] ?? "");
  }

  const stock = PAPER_STOCKS.find((s) => s.id === paperStock) ?? PAPER_STOCKS[0];
  const rowHeightPx = BASE_ROW_HEIGHT * spacing;
  const paperStyle: React.CSSProperties = {
    ["--row-height" as string]: `${rowHeightPx}px`,
    ...(stock.file
      ? { backgroundImage: `url(/paper/${stock.file})`, backgroundSize: "cover" }
      : {}),
  };

  return (
    <div
      className={`paper ${isCompleted ? "paper-completed" : ""}`}
      style={paperStyle}
    >
      <div className="paper-inner">
        {rows.map((r, i) => (
          <div key={i} className="paper-row" data-row={i}>
            <span className="paper-text">
              {renderRow(r, colorRows[i], i, cursor)}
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

type Run = { text: string; red: boolean };

function groupRuns(text: string, colors: string): Run[] {
  if (text.length === 0) return [];
  const runs: Run[] = [];
  let buf = text[0];
  let red = colors[0] === "r";
  for (let i = 1; i < text.length; i++) {
    const thisRed = colors[i] === "r";
    if (thisRed === red) {
      buf += text[i];
    } else {
      runs.push({ text: buf, red });
      buf = text[i];
      red = thisRed;
    }
  }
  runs.push({ text: buf, red });
  return runs;
}

function renderRun(r: Run, key: string | number): React.ReactNode {
  return (
    <span key={key} className={r.red ? "ink-red" : undefined}>
      {r.text}
    </span>
  );
}

function renderRow(
  text: string,
  colors: string,
  rowIndex: number,
  cursor?: Cursor
): React.ReactNode {
  const onCursorRow = cursor?.row === rowIndex;

  if (text.length === 0) {
    return onCursorRow ? (
      <>
        <span className="cursor" aria-hidden="true" />
        {"\u00A0"}
      </>
    ) : (
      "\u00A0"
    );
  }

  const runs = groupRuns(text, colors);

  if (!onCursorRow) {
    return <>{runs.map((r, i) => renderRun(r, i))}</>;
  }

  const cursorCol = cursor!.col;
  const out: React.ReactNode[] = [];
  let pos = 0;
  let inserted = false;

  runs.forEach((r, i) => {
    const end = pos + r.text.length;
    if (!inserted && cursorCol >= pos && cursorCol < end) {
      const split = cursorCol - pos;
      if (split > 0) {
        out.push(renderRun({ text: r.text.substring(0, split), red: r.red }, `${i}a`));
      }
      out.push(<span key={`cur-${i}`} className="cursor" aria-hidden="true" />);
      if (split < r.text.length) {
        out.push(renderRun({ text: r.text.substring(split), red: r.red }, `${i}b`));
      }
      inserted = true;
    } else {
      out.push(renderRun(r, i));
    }
    pos = end;
  });

  if (!inserted) {
    out.push(<span key="cur-tail" className="cursor" aria-hidden="true" />);
    out.push("\u00A0");
  }

  return <>{out}</>;
}
