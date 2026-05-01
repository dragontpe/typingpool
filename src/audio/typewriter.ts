import type { SoundName } from "../types";

const SOUNDS: Record<SoundName, string> = {
  tap: "/sounds/tap.wav",
  space: "/sounds/space.wav",
  return: "/sounds/return.wav",
  dink: "/sounds/dink.wav",
  chime: "/sounds/chime.wav",
  ping: "/sounds/ping.wav",
  roll_up: "/sounds/roll_up.wav",
  roll_down: "/sounds/roll_down.wav",
};

let ctx: AudioContext | null = null;
const buffers: Partial<Record<SoundName, AudioBuffer>> = {};
let masterGainNode: GainNode | null = null;
let masterVolume = 0.6;
let enabled = true;

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext)();
    masterGainNode = ctx.createGain();
    masterGainNode.gain.value = masterVolume;
    masterGainNode.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export async function preloadSounds(): Promise<void> {
  const c = getCtx();
  await Promise.all(
    (Object.entries(SOUNDS) as [SoundName, string][]).map(async ([name, url]) => {
      const res = await fetch(url);
      const arr = await res.arrayBuffer();
      const buf = await c.decodeAudioData(arr);
      buffers[name] = buf;
    })
  );
}

export function setVolume(v: number) {
  masterVolume = Math.max(0, Math.min(1, v));
  if (masterGainNode) masterGainNode.gain.value = masterVolume;
}

export function setEnabled(on: boolean) {
  enabled = on;
}

export function isEnabled(): boolean {
  return enabled;
}

export function getVolume(): number {
  return masterVolume;
}

/** Plays a sample with optional pitch variation (semitones). */
export function play(name: SoundName, pitchCents = 0, gain = 1.0) {
  if (!enabled) return;
  const buf = buffers[name];
  if (!buf || !ctx || !masterGainNode) return;

  // macOS WKWebView leaves the AudioContext suspended until a user gesture.
  // Calling resume() from inside a keydown handler (which is how play() fires)
  // counts as a gesture, so this unsticks the context on first keypress.
  if (ctx.state === "suspended") ctx.resume();

  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = Math.pow(2, pitchCents / 1200);

  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(g).connect(masterGainNode);
  src.start(0);
}

/** Tap sound with slight random pitch variation for "real typewriter" feel. */
export function tap() {
  // +/- 70 cents, slight gain jitter
  const cents = (Math.random() * 140) - 70;
  const gain = 0.85 + Math.random() * 0.3;
  play("tap", cents, gain);
}

export function space() {
  play("space", (Math.random() * 60) - 30, 0.9 + Math.random() * 0.2);
}

export function carriageReturn() {
  play("return");
}

export function dink() {
  play("dink", (Math.random() * 40) - 20);
}

export function bell() {
  // Slight delay so the chime rings *after* the keystroke tap rather than
  // underneath it, and louder so it cuts through.
  setTimeout(() => play("chime", 0, 1.8), 70);
}

export function rollUp() {
  play("roll_up");
}

export function rollDown() {
  play("roll_down");
}
