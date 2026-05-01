import {
  BaseDirectory,
  mkdir,
  readDir,
  readTextFile,
  writeTextFile,
  remove,
  exists,
} from "@tauri-apps/plugin-fs";
import type { Session, SessionSummary } from "../types";
import { emptyPage, countWords } from "../engine/typewriter";

const DOCS_DIR = "TypingPool Documents";

async function ensureDir() {
  if (!(await exists(DOCS_DIR, { baseDir: BaseDirectory.Document }))) {
    await mkdir(DOCS_DIR, {
      baseDir: BaseDirectory.Document,
      recursive: true,
    });
  }
}

function filenameFor(id: string): string {
  return `${DOCS_DIR}/${id}.json`;
}

export async function listSessions(): Promise<SessionSummary[]> {
  await ensureDir();
  try {
    const entries = await readDir(DOCS_DIR, {
      baseDir: BaseDirectory.Document,
    });
    const summaries: SessionSummary[] = [];
    for (const entry of entries) {
      if (!entry.name?.endsWith(".json")) continue;
      try {
        const raw = await readTextFile(`${DOCS_DIR}/${entry.name}`, {
          baseDir: BaseDirectory.Document,
        });
        const s: Session = JSON.parse(raw);
        const wc =
          s.wordCount ??
          s.completedPages.reduce((n, p) => n + countWords(p), 0) +
            countWords(s.currentPage);
        summaries.push({
          id: s.id,
          name: s.name,
          updatedAt: s.updatedAt,
          wordCount: wc,
          pageCount: s.completedPages.length + 1,
        });
      } catch {
        // skip corrupt files
      }
    }
    summaries.sort((a, b) => b.updatedAt - a.updatedAt);
    return summaries;
  } catch {
    return [];
  }
}

export async function loadSession(id: string): Promise<Session | null> {
  try {
    const raw = await readTextFile(filenameFor(id), {
      baseDir: BaseDirectory.Document,
    });
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function saveSession(session: Session): Promise<void> {
  await ensureDir();
  session.updatedAt = Date.now();
  session.wordCount =
    session.completedPages.reduce((n, p) => n + countWords(p), 0) +
    countWords(session.currentPage);
  await writeTextFile(filenameFor(session.id), JSON.stringify(session), {
    baseDir: BaseDirectory.Document,
  });
}

export async function deleteSession(id: string): Promise<void> {
  try {
    await remove(filenameFor(id), { baseDir: BaseDirectory.Document });
  } catch {
    // ignore
  }
}

export function newSession(name: string): Session {
  const now = Date.now();
  return {
    id: `s-${now}-${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim() || "Untitled",
    createdAt: now,
    updatedAt: now,
    wordCount: 0,
    completedPages: [],
    currentPage: emptyPage(),
    cursor: { row: 0, col: 0 },
    ribbonColor: "black",
    paperStock: "plain",
    lineSpacing: 1,
    fontId: "special-elite",
  };
}
