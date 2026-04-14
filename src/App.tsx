import { useState } from "react";
import { Launcher } from "./components/Launcher";
import { Typewriter } from "./components/Typewriter";
import { About } from "./components/About";
import type { View } from "./types";
import "./App.css";

export default function App() {
  const [view, setView] = useState<View>({ kind: "launcher" });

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
