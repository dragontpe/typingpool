import { useEffect, useState } from "react";
import type { SessionSummary } from "../types";
import {
  listSessions,
  newSession,
  saveSession,
  deleteSession,
} from "../storage/sessions";

type Props = {
  onOpen: (id: string) => void;
  onAbout: () => void;
};

function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function Launcher({ onOpen, onAbout }: Props) {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const s = await listSessions();
    setSessions(s);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleNew() {
    const name = newName.trim() || `Draft — ${new Date().toLocaleDateString()}`;
    const s = newSession(name);
    await saveSession(s);
    onOpen(s.id);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Permanently delete "${name}"? This cannot be undone.`)) return;
    await deleteSession(id);
    await refresh();
  }

  return (
    <div className="launcher">
      <div className="launcher-inner">
        <header className="launcher-header">
          <div className="launcher-brand">
            <span className="brand-logo">⌨</span>
            <h1>TypingPool</h1>
          </div>
          <p className="launcher-tagline">
            A typewriter for first drafts. No backspace police, no distractions,
            no cloud.
          </p>
        </header>

        <section className="launcher-new">
          <h2>New draft</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleNew();
            }}
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name your draft…"
              maxLength={60}
              autoFocus
            />
            <button type="submit" className="btn-primary">
              Load paper ⏎
            </button>
          </form>
        </section>

        <section className="launcher-list">
          <h2>Your pool {sessions.length > 0 && <span className="count">({sessions.length})</span>}</h2>
          {loading ? (
            <div className="empty">Loading…</div>
          ) : sessions.length === 0 ? (
            <div className="empty">Nothing in the pool yet. Start a new draft above.</div>
          ) : (
            <ul className="session-list">
              {sessions.map((s) => (
                <li key={s.id} className="session-row">
                  <button
                    className="session-open"
                    onClick={() => onOpen(s.id)}
                  >
                    <span className="session-name">{s.name}</span>
                    <span className="session-meta">
                      {s.pageCount} page{s.pageCount === 1 ? "" : "s"} ·{" "}
                      {s.wordCount} word{s.wordCount === 1 ? "" : "s"} ·{" "}
                      {formatDate(s.updatedAt)}
                    </span>
                  </button>
                  <button
                    className="session-delete"
                    onClick={() => handleDelete(s.id, s.name)}
                    title="Delete draft"
                    aria-label={`Delete ${s.name}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="launcher-footer">
          <button className="btn-link" onClick={onAbout}>
            About
          </button>
        </footer>
      </div>
    </div>
  );
}
