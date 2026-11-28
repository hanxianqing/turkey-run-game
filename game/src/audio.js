// audio.js — every sound in the game is synthesized with WebAudio.
// No audio files, no network: just oscillators, noise and envelopes.

let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// A short, cheerful harvest jig, one note per step. Low volume, loops.
const MELODY = [
  523, 659, 784, 659, 880, 784, 659, 523,
  587, 659, 784, 880, 784, 659, 587, 523,
  523, 659, 784, 659, 880, 1047, 880, 784,
  784, 659, 587, 659, 523, 0, 392, 0,
];
const BASS = [131, 131, 175, 196, 131, 131, 175, 196, 165, 165, 196, 220, 196, 165, 131, 98];

function ensureCtx() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = 0) {
  const ac = ensureCtx();
  if (!ac || muted || !freq) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.2, lowpass = 1200) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

// --- one-shot effects, named for the moment they mark ---------------------

export function sfxJump() { tone(280, 0.16, 'square', 0.07, 0, 620); }
export function sfxCorn() { tone(880, 0.09, 'sine', 0.14); tone(1318, 0.12, 'sine', 0.12, 0.07); }
export function sfxFeather() {
  [660, 880, 1108, 1318].forEach((f, i) => tone(f, 0.12, 'triangle', 0.13, i * 0.06));
}
export function sfxStumble() { noiseBurst(0.18, 0.25, 700); tone(140, 0.22, 'sawtooth', 0.1, 0, 70); }
export function sfxNearMiss() { tone(1567, 0.07, 'sine', 0.08); }
export function sfxGobble() {
  // A turkey gobble: three quick descending blips.
  [420, 360, 300].forEach((f, i) => tone(f, 0.09, 'square', 0.09, i * 0.09, f * 0.7));
}
export function sfxCaught() {
  [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.12, i * 0.22));
  noiseBurst(0.4, 0.15, 500);
}
export function sfxEscape() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.11));
}
export function sfxClick() { tone(700, 0.05, 'sine', 0.08); }
export function sfxStage() { tone(784, 0.12, 'triangle', 0.1); tone(1047, 0.18, 'triangle', 0.1, 0.1); }

export function startMusic() {
  if (musicTimer || muted) return;
  ensureCtx();
  musicTimer = setInterval(() => {
    if (muted || !ctx) return;
    const note = MELODY[musicStep % MELODY.length];
    const bass = BASS[musicStep % BASS.length];
    if (note) tone(note, 0.16, 'triangle', 0.045);
    if (musicStep % 2 === 0) tone(bass, 0.3, 'sine', 0.05);
    musicStep++;
  }, 170);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  return muted;
}

export function isMuted() { return muted; }

export function unlockAudio() { ensureCtx(); }
