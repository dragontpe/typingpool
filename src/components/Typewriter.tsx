import { useEffect, useRef, useState, useCallback } from "react";
import type { Session } from "../types";
import { COLS, ROWS } from "../types";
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

type Props = {
  sessionId: string;
  onExit: () => void;
};

const AUTOSAVE_DEBOUNCE_MS = 700;

export function Typewriter({ sessionId, onExit }: Props) {
  const [session, setSession] = useState<Session | null>(null);
  const [showStack, setShowStack] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [volume, setVol] = useState(0.6);
  const saveTimerRef = useRef<number | null>(null);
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

  // Debounced autosave whenever session changes
  useEffect(() => {
    if (!session) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveSession(session);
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
          const r = newLine(prev.currentPage, prev.cursor);
          return applyResult(r, prev);
        });
        return;
      }

      // Typable character
      if (e.key.length === 1) {
        e.preventDefault();
        setSession((prev) => {
          if (!prev) return prev;
          const r = insertChar(prev.currentPage, prev.cursor, e.key);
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

  if (!session) {
    return <div className="typewriter-loading">Loading draft…</div>;
  }

  const wc =
    session.completedPages.reduce((n, p) => n + countWords(p), 0) +
    countWords(session.currentPage);
  const pageNumber = session.completedPages.length + 1;

  return (
    <div className="typewriter">
      <div className="top-bar">
        <button className="btn-ghost" onClick={onExit} title="Back to pool (Esc)">
          ‹ Pool
        </button>
        <div className="session-title">{session.name}</div>
        <div className="top-bar-tools">
          <button
            className="btn-ghost"
            onClick={() => setShowStack((v) => !v)}
            title={showStack ? "Hide stack" : "Show stack"}
          >
            Stack ({session.completedPages.length})
          </button>
          <button
            className="btn-ghost"
            onClick={() => exportSessionToPdf(session)}
            title="Export to PDF"
          >
            PDF
          </button>
          <button
            className={`btn-ghost ${soundOn ? "" : "off"}`}
            onClick={() => {
              setEnabled(!soundOn);
              setSoundOn(!soundOn);
            }}
            title={soundOn ? "Mute" : "Unmute"}
          >
            {soundOn ? "♪ On" : "♪ Off"}
          </button>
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
            className="volume-slider"
          />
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
          />
        </div>

        {showStack && (
          <PageStackDrawer
            pages={session.completedPages}
            onClose={() => setShowStack(false)}
          />
        )}
      </div>

      <div className="status-bar">
        <span>
          Page {pageNumber} · Line {session.cursor.row + 1}/{ROWS} · Col{" "}
          {session.cursor.col + 1}/{COLS}
        </span>
        <span>{wc} {wc === 1 ? "word" : "words"}</span>
      </div>
    </div>
  );
}
