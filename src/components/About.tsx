type Props = {
  onBack: () => void;
};

export function About({ onBack }: Props) {
  return (
    <div className="about-panel">
      <div className="about-inner">
        <h1>TypingPool</h1>
        <p className="about-tag">A digital typewriter for first drafts.</p>

        <section>
          <h3>What is this?</h3>
          <p>
            TypingPool is a single-purpose writing app modelled on a mechanical
            typewriter. You type, a key clacks, the bell rings near the right
            margin, the page rolls out when it's full, and your completed pages
            stack up behind you. Each session lives in the pool; you can have as
            many as you like and return to any of them.
          </p>
          <p>
            It is not a word processor. It is a <em>first draft machine</em>.
            The constraints are the feature.
          </p>
        </section>

        <section>
          <h3>Sounds</h3>
          <p>
            All keystroke sounds are extracted from <strong>TappyType 2.x</strong>
            , a 1995 Macintosh control panel by Colin Klipsch distributed as
            freeware and preserved on Macintosh Garden. The original 11 kHz
            8-bit samples are played verbatim — no remastering, no replacement.
            That slight analog crunch is real, it's 31 years old, and it should
            stay.
          </p>
        </section>

        <section>
          <h3>Font</h3>
          <p>
            <strong>Special Elite</strong> by Brian J. Bonislawsky (Astigmatic).
            Open Font License. A reproduction of the Smith-Corona Special Elite
            typewriter face with the slightly uneven ink we're all here for.
          </p>
        </section>

        <section>
          <h3>Controls</h3>
          <ul>
            <li><kbd>Any key</kbd> — type it (tap sound + advance cursor)</li>
            <li><kbd>Space</kbd> — spacebar thunk</li>
            <li><kbd>Enter</kbd> — carriage return (clunk + new line)</li>
            <li><kbd>Backspace</kbd> — erase one character (soft mode: within current page)</li>
            <li><kbd>Esc</kbd> — save and return to the pool</li>
          </ul>
          <p className="small">
            Arrow keys and cursor navigation are intentionally disabled. This is
            a typewriter. Keep going.
          </p>
        </section>

        <section>
          <h3>Export</h3>
          <p>
            PDF export uses A4 paper, ~1" margins, Special Elite embedded. Each
            completed page plus the in-progress page becomes one PDF page.
          </p>
        </section>

        <section className="about-credits">
          <p>
            Made by <a href="https://github.com/dragontpe">dragontpe</a>, 2026.
            MIT licensed.
          </p>
          <p className="small">
            Sounds originally © Colin Klipsch (TappyType, 1995, freeware).
            Special Elite font © Astigmatic (OFL).
          </p>
        </section>

        <div className="about-footer">
          <button className="btn-primary" onClick={onBack}>
            Back to the pool
          </button>
        </div>
      </div>
    </div>
  );
}
