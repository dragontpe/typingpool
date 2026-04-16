import { useState } from "react";
import type { Page, PaperStockId, LineSpacing } from "../types";
import { PageView } from "./PageView";

type Props = {
  pages: Page[];
  onClose: () => void;
  paperStock?: PaperStockId;
  lineSpacing?: LineSpacing;
};

export function PageStackDrawer({ pages, onClose, paperStock, lineSpacing }: Props) {
  const [focused, setFocused] = useState<number | null>(null);

  if (pages.length === 0) {
    return (
      <aside className="stack-drawer">
        <div className="stack-header">
          <h3>Stack</h3>
          <button className="btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="stack-empty">
          No completed pages yet. Finish a page to see it stack up here.
        </div>
      </aside>
    );
  }

  return (
    <aside className="stack-drawer">
      <div className="stack-header">
        <h3>Stack ({pages.length})</h3>
        <button className="btn-ghost" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="stack-scroll">
        {pages.map((p, i) => (
          <div
            key={i}
            className={`stack-page ${focused === i ? "focused" : ""}`}
            onClick={() => setFocused(focused === i ? null : i)}
            style={{ zIndex: pages.length - i }}
          >
            <div className="stack-page-label">Page {i + 1}</div>
            <PageView page={p} pageNumber={i + 1} isCompleted paperStock={paperStock} lineSpacing={lineSpacing} />
          </div>
        ))}
      </div>
    </aside>
  );
}
