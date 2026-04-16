import { useState, useEffect } from "react";
import { Launcher } from "./components/Launcher";
import { Typewriter } from "./components/Typewriter";
import { About } from "./components/About";
import type { View } from "./types";
import "./App.css";

export default function App() {
  const [view, setView] = useState<View>({ kind: "launcher" });
  const [splash, setSplash] = useState(true);
  const [splashFade, setSplashFade] = useState(false);

  useEffect(() => {
    if (!splash) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fadeDelay = reduce ? 800 : 1800;
    const hideDelay = reduce ? 850 : 2400;
    const fadeTimer = setTimeout(() => setSplashFade(true), fadeDelay);
    const hideTimer = setTimeout(() => setSplash(false), hideDelay);
    const dismiss = () => {
      setSplashFade(true);
      setTimeout(() => setSplash(false), 300);
    };
    window.addEventListener("keydown", dismiss);
    window.addEventListener("mousedown", dismiss);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("mousedown", dismiss);
    };
  }, [splash]);

  if (splash) {
    return (
      <div
        className={`splash ${splashFade ? "splash-fade" : ""}`}
        role="img"
        aria-label="TypingPool — a typing pool from the 1950s"
      >
        <img src="/splash.png" alt="" className="splash-img" />
        <div className="splash-hint">Press any key</div>
      </div>
    );
  }

  return (
    <div className="app">
      {view.kind === "launcher" && (
        <Launcher
          onOpen={(id) => setView({ kind: "typing", sessionId: id })}
          onAbout={() => setView({ kind: "about" })}
        />
      )}
      {view.kind === "typing" && (
        <Typewriter
          sessionId={view.sessionId}
          onExit={() => setView({ kind: "launcher" })}
        />
      )}
      {view.kind === "about" && (
        <About onBack={() => setView({ kind: "launcher" })} />
      )}
    </div>
  );
}
