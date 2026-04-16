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
    const fadeTimer = setTimeout(() => setSplashFade(true), 2000);
    const hideTimer = setTimeout(() => setSplash(false), 2600);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (splash) {
    return (
      <div className={`splash ${splashFade ? "splash-fade" : ""}`}>
        <img src="/splash.png" alt="" className="splash-img" />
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
