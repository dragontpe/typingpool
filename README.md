# TypingPool

A digital typewriter for first drafts. No backspace police, no distractions, no cloud — just you, a sheet of A4, and the sound of mechanical keys from 1995.

Built with **Tauri v2 + React + TypeScript + Web Audio API**. Sounds extracted from **TappyType 2.x** (Colin Klipsch, 1995). 27 typewriter fonts bundled — Special Elite plus 26 CC0 typefaces from [Richard Polt's collection](https://site.xavier.edu/polt/typewriters/tw-fonts.html).

**[Download for macOS (Apple Silicon)](https://github.com/dragontpe/typingpool/releases/latest/download/TypingPool_0.3.0_aarch64.dmg)** | **[Download for macOS (Intel)](https://github.com/dragontpe/typingpool/releases/latest/download/TypingPool_0.3.0_x64.dmg)**

![TypingPool](public/splash.png)

## What it is

TypingPool is a single-purpose writing app modelled on a mechanical typewriter. You type, a key clacks, the bell rings near the right margin, the page rolls out when it's full, and your completed pages stack up behind you. Each writing session lives in the Pool; you can have as many as you like and return to any of them.

It is not a word processor. It is a **first draft machine**. The constraints are the feature — you can backspace within the current page, but you can't cursor-navigate and you can't re-edit completed pages. Forward-only, like a real typewriter.

When you're done, export the whole session to PDF.

## Features

- **Authentic 1995 keystroke audio** extracted straight from TappyType's Mac resource fork — 8 samples at 11 kHz, slightly crunchy, exactly as recorded 31 years ago
- **27 typewriter fonts** — Special Elite plus 26 CC0 typefaces from Richard Polt's collection. Royal Quiet Deluxe, Underwood Quiet Tab, Remington Noiseless, Olympia Congress, 1914 Woodstock, the original 1874 Sholes & Glidden, plus scripts and electrics. Per-document font picker with live previews
- **A4 paper** with ruled lines, 75 columns × 55 rows per sheet
- **Hard right margin** — carriage stops at col 75, bell rings each time you bonk against it. Press Return to continue, just like a real typewriter
- **Margin warning bell** at col 67 — rings 8 chars before the right margin, slightly delayed so it cuts through the keystroke tap
- **Auto page-flip** — at row 56 the paper rolls out and joins your stack
- **Black / Red ribbon toggle** — switch ink color mid-draft, just like flipping the lever on a real typewriter. Per-character color is preserved
- **Line spacing lever** — 1, 1.5, or 2 — scales both the visual line height and rows-per-page, just like a real platen knob
- **10 paper stocks** — plain, white, off-white, beige, yellow, orange, red, purple, blue, green, gray. Textures show on screen and embed in PDF exports
- **Multi-session Pool** — name each draft, return to any of them, delete when done
- **PDF export** via `pdf-lib` with the document's chosen typewriter font embedded, ribbon colors preserved, paper texture as full-bleed background
- **Autosave** every ~700ms with visible "Saved" timestamp, plus a manual save button
- **Volume + mute controls** — because sometimes you write at 2am
- **Splash screen** — vintage typing pool photograph on launch, dismissable by any key or click
- **Accessible** — focus-visible rings, ARIA labels, reduced-motion support, 4.5:1+ contrast throughout
- **Saves to Documents** — drafts live in `~/Documents/TypingPool Documents/` as readable JSON

## Controls

| Key | Action |
|-----|--------|
| **Any letter/digit/symbol** | Type it — tap sound + cursor advances |
| **Space** | Spacebar thunk |
| **Enter** | Carriage return — clunk + new line |
| **Backspace** | Erase (dink) — within current page only |
| **Esc** | Save + return to the Pool |

Arrow keys, cursor navigation, home/end, tab, and modifier key combos are intentionally disabled. This is a typewriter. Keep going.

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Framework | [Tauri v2](https://tauri.app/) |
| Frontend | React 19 + TypeScript |
| Build | Vite 7 |
| Audio | Web Audio API with sampled WAVs |
| PDF | [pdf-lib](https://pdf-lib.js.org/) + [@pdf-lib/fontkit](https://github.com/Hopding/fontkit) |
| Storage | Tauri fs plugin (`~/Documents/TypingPool Documents/`) |
| Default font | [Special Elite](https://fonts.google.com/specimen/Special+Elite) (Google Fonts, OFL) |
| Bundled fonts | [Richard Polt's typewriter font collection](https://site.xavier.edu/polt/typewriters/tw-fonts.html) — 26 typefaces, all CC0 |
| Source audio | [TappyType 2.x](https://macintoshgarden.org/apps/tappytype) by Colin Klipsch (1995) |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://rustup.rs/) (for Tauri)

### Install and Run

```bash
git clone https://github.com/dragontpe/typingpool.git
cd typingpool/app
npm install
npm run tauri dev
```

### Build for Production

Apple Silicon:
```bash
npm run tauri build -- --target aarch64-apple-darwin
```

Intel:
```bash
npm run tauri build -- --target x86_64-apple-darwin
```

Output: `src-tauri/target/<target>/release/bundle/dmg/TypingPool_0.3.0_*.dmg`

## Project Structure

```
app/
├── src/
│   ├── components/
│   │   ├── Launcher.tsx         # Pool — session picker
│   │   ├── Typewriter.tsx       # Typing view, ribbon, paper picker, font picker, shortcuts
│   │   ├── PageView.tsx         # Paper rendering + cursor + per-char color
│   │   ├── PageStackDrawer.tsx  # Completed pages drawer
│   │   └── About.tsx
│   ├── engine/
│   │   └── typewriter.ts        # Text buffer + color buffer, hard right margin, page break
│   ├── audio/
│   │   └── typewriter.ts        # Web Audio sample playback with pitch variation
│   ├── storage/
│   │   └── sessions.ts          # JSON sessions in ~/Documents/TypingPool Documents/
│   ├── export/
│   │   └── pdf.ts               # A4 PDF export with ribbon colors + paper texture
│   ├── fonts.ts                 # Registry of all 27 typewriter fonts
│   ├── types.ts                 # RibbonColor, PaperStock, Page (rows + colorRows), Session
│   ├── App.tsx                  # Splash screen + view routing
│   └── App.css                  # Desk aesthetic + paper + platen + accessibility
├── public/
│   ├── fonts/
│   │   ├── SpecialElite-Regular.ttf
│   │   └── polt/                # 26 CC0 typewriter fonts (Polt collection)
│   ├── sounds/                  # 8 TappyType samples
│   ├── paper/                   # 10 paper stock textures (JPG)
│   └── splash.png               # Launch screen
└── src-tauri/                   # Rust wrapper with fs + dialog plugins
```

## How the audio was extracted

TappyType 2.x from Macintosh Garden ships as a StuffIt archive containing a classic Mac control panel (`cdev` / creator `TapT!`). All 8 keystroke sounds live as `'snd '` resources in the resource fork — an 8-bit mono 11 kHz Mac audio format dating back to the Mac Plus era.

1. `unar Tappy-Type-2x.sit` — expand (resource fork preserved as `..namedfork/rsrc` on modern macOS)
2. Use Python `rsrcfork` library to read the resource fork
3. Parse each `'snd '` resource (mix of format 1 and format 2 Mac sound commands)
4. Extract sampled sound header (sample rate + encoding + raw 8-bit samples)
5. Wrap in WAV container at the original 11 kHz

The samples are played verbatim — no remastering, no replacement. You are hearing the exact waveforms that shipped on Colin Klipsch's 1995 floppy.

## Attribution

**Sounds** -- 1995 Colin Klipsch, distributed as freeware in TappyType 2.x. Preserved at [Macintosh Garden](https://macintoshgarden.org/apps/tappytype).

**Default font** — [Special Elite](https://fonts.google.com/specimen/Special+Elite) by Brian J. Bonislawsky / Astigmatic. Licensed under SIL Open Font License 1.1.

**Bundled fonts** — 26 typewriter typefaces from [Richard Polt's collection](https://site.xavier.edu/polt/typewriters/tw-fonts.html) at Xavier University, all released into the public domain (CC0). Includes 1914 Woodstock, Byron Mark I/II, Cassandre Classic/Graphika, Esteem, Fox Understroke, Kent, Lucien, Oliver Printype, Olympia Congress/Script, Patrician/Patrician 2, RaRo Italic, Reiner Graphika, Rem-Blick, Remington Noiseless, Royal Executive/Quiet Deluxe/Vogue, Sholes & Glidden, Silva, Spencerian Script, Testimonial, Underwood Quiet Tab, Venezia, VisOmatic, and Visomatic Electrite.

**Paper textures** — sourced and converted for this project.

**Inspiration** — [Hanx Writer](https://apps.apple.com/us/app/hanx-writer/id885697193) by Hitcents / Tom Hanks (iPad, 2014) for the "typewriter as focused writing app" concept.

**Port + original code** by [dragontpe](https://github.com/dragontpe), 2026. MIT licensed for the port code; see [LICENSE](LICENSE).

## License

MIT — see [LICENSE](LICENSE).
