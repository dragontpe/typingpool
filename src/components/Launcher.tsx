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

function BrandLogo() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect
        x="6"
        y="22"
        width="52"
        height="30"
        rx="3"
        fill="currentColor"
        opacity="0.15"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="14"
        y="10"
        width="36"
        height="16"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="16" cy="40" r="2.5" fill="currentColor" />
      <circle cx="24" cy="40" r="2.5" fill="currentColor" />
      <circle cx="32" cy="40" r="2.5" fill="currentColor" />
      <circle cx="40" cy="40" r="2.5" fill="currentColor" />
      <circle cx="48" cy="40" r="2.5" fill="currentColor" />
      <rect
        x="18"
        y="46"
        width="28"
        height="4"
        rx="1.5"
        fill="currentColor"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m1 0v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7h10ZM10 11v6M14 11v6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Launcher({ onOpen, onAbout }: Props) {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);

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

  async function handleDelete(id: string) {
    await deleteSession(id);
    setConfirmId(null);
    await refresh();
  }

  return (
    <div className="launcher">
      <div className="launcher-inner">
        <header className="launcher-header">
          <div className="launcher-brand">
            <span className="brand-logo" aria-hidden="true">
              <BrandLogo />
            </span>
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
              aria-label="Draft name"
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
                  {confirmId === s.id ? (
                    <div className="session-confirm" role="group" aria-label={`Confirm delete ${s.name}`}>
                      <span className="session-confirm-label">Delete?</span>
                      <button
                        className="session-confirm-yes"
                        onClick={() => handleDelete(s.id)}
                        autoFocus
                      >
                        Yes
                      </button>
                      <button
                        className="session-confirm-no"
                        onClick={() => setConfirmId(null)}
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      className="session-delete"
                      onClick={() => setConfirmId(s.id)}
                      title="Delete draft"
                      aria-label={`Delete ${s.name}`}
                    >
                      <TrashIcon />
                    </button>
                  )}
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
