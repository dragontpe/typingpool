import { useEffect, useRef, useState, useCallback } from "react";
import type { Session, RibbonColor, PaperStockId, LineSpacing } from "../types";
import { COLS, PAPER_STOCKS, LINE_SPACINGS, rowsFor } from "../types";
import {
  insertChar,
  newLine,
  backspace,
  countWords,
} from "../engine/typewriter";
import { loadSession, saveSession } from "../storage/sessions";
import {
  preloadSounds,
  tap,
  space,
  carriageReturn,
  dink,
  bell,
  rollUp,
  rollDown,
  setEnabled,
  isEnabled,
  setVolume,
  getVolume,
} from "../audio/typewriter";
import { exportSessionToPdf } from "../export/pdf";
import { PageView } from "./PageView";
import { PageStackDrawer } from "./PageStackDrawer";
import { TYPEWRITER_FONTS, getFont, DEFAULT_FONT_ID } from "../fonts";

type Props = {
  sessionId: string;
  onExit: () => void;
};

const AUTOSAVE_DEBOUNCE_MS = 700;

function SpeakerOnIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 9v6h4l5 4V5L8 9H4Z"
        fill="currentColor"
      />
      <path
        d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function SpeakerOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 9v6h4l5 4V5L8 9H4Z"
        fill="currentColor"
      />
      <path
        d="M16 9l5 6M21 9l-5 6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SpeakerVolumeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 9v6h4l5 4V5L8 9H4Z"
        fill="currentColor"
      />
      <path
        d="M16 9a4 4 0 0 1 0 6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.4-1.9 1.8-2.4 3.1M12 17h.01"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 3h8l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M14 3v4h4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8 14h1.5a1.5 1.5 0 0 1 0 3H8v-3Zm0 0v4m4-4h1.5a1.5 1.5 0 0 1 0 3H12v-3Zm0 0v4m4-4h2m-2 0v4m0-2h1.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PaperIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 3h8l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M14 3v4h4" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  );
}

function PaperPicker({
  current,
  onChange,
  open,
  onToggle,
}: {
  current: PaperStockId;
  onChange: (id: PaperStockId) => void;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="paper-picker-wrap" onMouseDown={(e) => e.stopPropagation()}>
      <button
        className="icon-btn"
        onClick={onToggle}
        title="Paper stock"
        aria-label="Paper stock"
        aria-expanded={open}
      >
        <PaperIcon />
      </button>
      {open && (
        <div className="paper-picker-panel" role="dialog" aria-label="Paper stock">
          <h4>Paper Stock</h4>
          <div className="paper-swatches">
            {PAPER_STOCKS.map((s) => (
              <button
                key={s.id}
                className={`paper-swatch ${current === s.id ? "active" : ""}`}
                style={{ background: s.swatch }}
                onClick={() => onChange(s.id)}
                title={s.label}
                aria-label={s.label}
                aria-pressed={current === s.id}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FontIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 19l4-12h2l4 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 15h6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M16 19h4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function FontPicker({
  current,
  onChange,
  open,
  onToggle,
}: {
  current: string;
  onChange: (id: string) => void;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="font-picker-wrap" onMouseDown={(e) => e.stopPropagation()}>
      <button
        className="icon-btn"
        onClick={onToggle}
        title="Typewriter font"
        aria-label="Typewriter font"
        aria-expanded={open}
      >
        <FontIcon />
      </button>
      {open && (
        <div className="font-picker-panel" role="dialog" aria-label="Typewriter font">
          <h4>Typewriter Font</h4>
          <div className="font-list">
            {TYPEWRITER_FONTS.map((f) => (
              <button
                key={f.id}
                className={`font-row ${current === f.id ? "active" : ""}`}
                onClick={() => onChange(f.id)}
                title={f.description}
                aria-pressed={current === f.id}
              >
                <span className="font-row-label" style={{ fontFamily: `"${f.family}", monospace` }}>
                  {f.label}
                </span>
                <span className="font-row-sample" style={{ fontFamily: `"${f.family}", monospace` }}>
                  AaBbCc 0123
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LineSpacingToggle({
  spacing,
  onChange,
}: {
  spacing: LineSpacing;
  onChange: (s: LineSpacing) => void;
}) {
  return (
    <div
      className="spacing-toggle"
      role="group"
      aria-label="Line spacing"
      title={`Line spacing: ${spacing === 1 ? "single" : spacing === 1.5 ? "one-and-a-half" : "double"}`}
    >
      {LINE_SPACINGS.map((s) => (
        <button
          key={s}
          type="button"
          className={`spacing-option ${spacing === s ? "active" : ""}`}
          onClick={() => onChange(s)}
          aria-pressed={spacing === s}
          aria-label={`Line spacing ${s}`}
          title={`Line spacing ${s}`}
        >
          {s === 1.5 ? "1½" : s}
        </button>
      ))}
    </div>
  );
}

function RibbonToggle({
  color,
  onChange,
}: {
  color: RibbonColor;
  onChange: (c: RibbonColor) => void;
}) {
  return (
    <div
      className="ribbon-toggle"
      role="group"
      aria-label="Ribbon color"
      title={`Ribbon: ${color === "red" ? "red" : "black"}`}
    >
      <button
        type="button"
        className={`ribbon-dot black ${color === "black" ? "active" : ""}`}
        onClick={() => onChange("black")}
        aria-pressed={color === "black"}
        aria-label="Use black ribbon"
        title="Black ribbon"
      >
        <span className="swatch" />
      </button>
      <button
        type="button"
        className={`ribbon-dot red ${color === "red" ? "active" : ""}`}
        onClick={() => onChange("red")}
        aria-pressed={color === "red"}
        aria-label="Use red ribbon"
        title="Red ribbon"
      >
        <span className="swatch" />
      </button>
    </div>
  );
}

function SaveIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 3h11l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <rect x="7" y="13" width="10" height="6" rx="1" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 3v4h6V3" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

function StackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="14" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 8h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V8Z" stroke="currentColor" strokeWidth="1.75" fill="rgba(0,0,0,0.25)" />
    </svg>
  );
}

function formatSavedTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function Typewriter({ sessionId, onExit }: Props) {
  const [session, setSession] = useState<Session | null>(null);
  const [showStack, setShowStack] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [volume, setVol] = useState(0.6);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showPaperPicker, setShowPaperPicker] = useState(false);
  const [showFontPicker, setShowFontPicker] = useState(false);
  const saveTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const animatingPageFlipRef = useRef(false);
  const [pageFlipClass, setPageFlipClass] = useState("");

  // Load session on mount
  useEffect(() => {
    (async () => {
      const s = await loadSession(sessionId);
      if (s) setSession(s);
      await preloadSounds();
      setEnabled(true);
      setVolume(0.6);
      setSoundOn(isEnabled());
      setVol(getVolume());
    })();
  }, [sessionId]);

  // Apply chosen typewriter font via CSS variable. Resets to Special Elite on
  // unmount so the launcher and other views aren't affected.
  useEffect(() => {
    const fontId = session?.fontId ?? DEFAULT_FONT_ID;
    const font = getFont(fontId);
    document.documentElement.style.setProperty("--tw-font", `"${font.family}"`);
    return () => {
      document.documentElement.style.setProperty("--tw-font", `"SpecialElite"`);
    };
  }, [session?.fontId]);

  // Debounced autosave whenever session changes
  useEffect(() => {
    if (!session) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      await saveSession(session);
      const ts = Date.now();
      setSavedAt(ts);
      setSavedFlash(true);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = window.setTimeout(() => setSavedFlash(false), 1400);
    }, AUTOSAVE_DEBOUNCE_MS);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [session]);

  const applyResult = useCallback(
    (
      result: ReturnType<typeof insertChar>,
      prev: Session
    ): Session => {
      // Play sound events
      for (const ev of result.events) {
        if (ev.kind === "tap") tap();
        else if (ev.kind === "space") space();
        else if (ev.kind === "return") carriageReturn();
        else if (ev.kind === "bell") bell();
        else if (ev.kind === "dink") dink();
        else if (ev.kind === "page-complete") {
          // schedule the roll_up + roll_down with a small delay for visual impact
          rollUp();
          setTimeout(() => rollDown(), 500);
        }
      }

      let completed = prev.completedPages;
      if (result.completedPage) {
        completed = [...completed, result.completedPage];
        animatingPageFlipRef.current = true;
        setPageFlipClass("page-flip");
        setTimeout(() => {
          setPageFlipClass("");
          animatingPageFlipRef.current = false;
        }, 900);
      }

      return {
        ...prev,
        completedPages: completed,
        currentPage: result.page,
        cursor: result.cursor,
      };
    },
    []
  );

  // Keyboard handler
  useEffect(() => {
    if (!session) return;

    const handler = (e: KeyboardEvent) => {
      // Ignore modifier combinations (except shift for capitals/symbols)
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // Exclude navigation keys entirely (soft mode, no cursor nav)
      if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight" ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === "PageUp" ||
        e.key === "PageDown" ||
        e.key === "Tab"
      ) {
        e.preventDefault();
        return;
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        setSession((prev) => {
          if (!prev) return prev;
          const r = backspace(prev.currentPage, prev.cursor);
          return applyResult(r, prev);
        });
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        setSession((prev) => {
          if (!prev) return prev;
          const r = newLine(
            prev.currentPage,
            prev.cursor,
            rowsFor(prev.lineSpacing ?? 1)
          );
          return applyResult(r, prev);
        });
        return;
      }

      // Typable character
      if (e.key.length === 1) {
        e.preventDefault();
        setSession((prev) => {
          if (!prev) return prev;
          const r = insertChar(
            prev.currentPage,
            prev.cursor,
            e.key,
            prev.ribbonColor ?? "black",
            rowsFor(prev.lineSpacing ?? 1)
          );
          return applyResult(r, prev);
        });
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        // Save immediately then exit
        setSession((prev) => {
          if (prev) saveSession(prev);
          return prev;
        });
        onExit();
        return;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [session, onExit, applyResult]);

  // Close popovers on outside click
  useEffect(() => {
    if (!showShortcuts && !showPaperPicker && !showFontPicker) return;
    const onDocClick = () => {
      setShowShortcuts(false);
      setShowPaperPicker(false);
      setShowFontPicker(false);
    };
    window.addEventListener("mousedown", onDocClick);
    return () => window.removeEventListener("mousedown", onDocClick);
  }, [showShortcuts, showPaperPicker, showFontPicker]);

  const doSave = useCallback(async () => {
    if (!session) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    await saveSession(session);
    const ts = Date.now();
    setSavedAt(ts);
    setSavedFlash(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setSavedFlash(false), 1400);
  }, [session]);

  if (!session) {
    return <div className="typewriter-loading">Loading draft…</div>;
  }

  const wc =
    session.completedPages.reduce((n, p) => n + countWords(p), 0) +
    countWords(session.currentPage);
  const pageNumber = session.completedPages.length + 1;
  const lineSpacing: LineSpacing = session.lineSpacing ?? 1;
  const rowsPerPage = rowsFor(lineSpacing);

  return (
    <div className="typewriter">
      <div className="top-bar">
        <button className="btn-ghost" onClick={onExit} title="Back to pool (Esc)">
          ‹ Pool
        </button>
        <div className="session-title" title={session.name}>{session.name}</div>
        {savedAt !== null && (
          <div
            className={`saved-indicator ${savedFlash ? "visible" : ""}`}
            aria-live="polite"
          >
            Saved · {formatSavedTime(savedAt)}
          </div>
        )}
        <div className="top-bar-tools">
          <button
            className="icon-btn stack-btn"
            onClick={() => setShowStack((v) => !v)}
            title={`${showStack ? "Hide" : "Show"} stack (${session.completedPages.length} completed page${session.completedPages.length === 1 ? "" : "s"})`}
            aria-label={`${showStack ? "Hide" : "Show"} stack`}
            aria-pressed={showStack}
          >
            <StackIcon />
            {session.completedPages.length > 0 && (
              <span className="stack-count" aria-hidden="true">
                {session.completedPages.length}
              </span>
            )}
          </button>
          <button
            className="icon-btn"
            onClick={() => exportSessionToPdf(session)}
            title="Export to PDF"
            aria-label="Export to PDF"
          >
            <PdfIcon />
          </button>
          <button
            className="icon-btn"
            onClick={doSave}
            title="Save now"
            aria-label="Save now"
          >
            <SaveIcon />
          </button>
          <RibbonToggle
            color={session.ribbonColor ?? "black"}
            onChange={(c) =>
              setSession((prev) => (prev ? { ...prev, ribbonColor: c } : prev))
            }
          />
          <LineSpacingToggle
            spacing={lineSpacing}
            onChange={(s) =>
              setSession((prev) => (prev ? { ...prev, lineSpacing: s } : prev))
            }
          />
          <PaperPicker
            current={session.paperStock ?? "plain"}
            onChange={(id) => {
              setSession((prev) => (prev ? { ...prev, paperStock: id } : prev));
              setShowPaperPicker(false);
            }}
            open={showPaperPicker}
            onToggle={() => {
              setShowPaperPicker((v) => !v);
              setShowShortcuts(false);
              setShowFontPicker(false);
            }}
          />
          <FontPicker
            current={session.fontId ?? DEFAULT_FONT_ID}
            onChange={(id) => {
              setSession((prev) => (prev ? { ...prev, fontId: id } : prev));
              setShowFontPicker(false);
            }}
            open={showFontPicker}
            onToggle={() => {
              setShowFontPicker((v) => !v);
              setShowShortcuts(false);
              setShowPaperPicker(false);
            }}
          />
          <button
            className={`icon-btn ${soundOn ? "" : "off"}`}
            onClick={() => {
              setEnabled(!soundOn);
              setSoundOn(!soundOn);
            }}
            title={soundOn ? "Mute sound" : "Unmute sound"}
            aria-label={soundOn ? "Mute sound" : "Unmute sound"}
            aria-pressed={!soundOn}
          >
            {soundOn ? <SpeakerOnIcon /> : <SpeakerOffIcon />}
          </button>
          <div className="volume-wrap">
            <SpeakerVolumeIcon />
            <input
              type="range"
              min="0"
              max="100"
              value={volume * 100}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10) / 100;
                setVol(v);
                setVolume(v);
              }}
              title="Volume"
              aria-label="Volume"
              className="volume-slider"
            />
          </div>
          <div
            className="shortcuts-wrap"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              className="icon-btn"
              onClick={() => {
                setShowShortcuts((v) => !v);
                setShowPaperPicker(false);
                setShowFontPicker(false);
              }}
              title="Keyboard shortcuts"
              aria-label="Keyboard shortcuts"
              aria-expanded={showShortcuts}
            >
              <HelpIcon />
            </button>
            {showShortcuts && (
              <div className="shortcuts-panel" role="dialog" aria-label="Keyboard shortcuts">
                <h4>Keyboard</h4>
                <dl>
                  <dt>Esc</dt>
                  <dd>Save and return to pool</dd>
                  <dt>Enter</dt>
                  <dd>New line (with bell near margin)</dd>
                  <dt>Backspace</dt>
                  <dd>Erase last character</dd>
                  <dt>A–Z · 0–9</dt>
                  <dd>Type onto the page</dd>
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="stage-wrap">
        <div className={`carriage ${pageFlipClass}`}>
          <div className="platen">
            <div className="platen-rod" />
          </div>

          <PageView
            page={session.currentPage}
            cursor={session.cursor}
            pageNumber={pageNumber}
            paperStock={session.paperStock}
            lineSpacing={lineSpacing}
          />
        </div>

        {showStack && (
          <PageStackDrawer
            pages={session.completedPages}
            onClose={() => setShowStack(false)}
            paperStock={session.paperStock}
            lineSpacing={lineSpacing}
          />
        )}
      </div>

      <div className="status-bar">
        <span>
          Page {pageNumber} · Line {session.cursor.row + 1}/{rowsPerPage} · Col{" "}
          {session.cursor.col + 1}/{COLS}
        </span>
        <span>{wc} {wc === 1 ? "word" : "words"}</span>
      </div>
    </div>
  );
}
