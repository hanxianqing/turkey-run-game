// main.js — entry point. Wires the canvas, input and game together and
// runs the frame loop. Nothing here knows how a turkey draws itself.

import { createGame } from './game.js';
import { initInput } from './input.js';
import { unlockAudio as unlockSound } from './audio.js';

const canvas = document.getElementById('game');
const { game, applyShot, frame } = createGame(canvas);

initInput(canvas, () => {
  unlockSound();
});

// ?shot=title|play|kitchen|caught|escaped — deterministic scenes for the
// entry's screenshots. Without it, the game opens on the title screen.
let shot = null;
try {
  shot = new URLSearchParams(window.location.search).get('shot');
} catch { /* plain file open: title screen */ }
applyShot(shot);

// Expose a tiny handle for headless play-tests: window.__giblet gives the
// test the live state (screen, score, distance, hearts) without touching
// the game's own code.
window.__giblet = {
  state: () => game.state,
  score: () => game.score,
  distance: () => game.distance,
  hearts: () => game.hearts,
  obstacles: () => game.obstacles.length,
  farmerGap: () => game.farmer.gap,
  turkeyY: () => game.turkey.y,
  turkeyGrounded: () => game.turkey.grounded,
  turkeyX: () => game.turkey.x,
  time: () => game.time,
  speed: () => game.speed,
  obstaclesPos: () => game.obstacles.map((o) => ({ kind: o.kind, x: o.x, w: o.w, y: o.y, h: o.h, seed: o.seed })),
  start: () => { if (game.state === 'title') document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); },
};

// The frame loop: fixed clamp on dt so a slow tab cannot tunnel the bird
// through an obstacle, and the loop never stops — menus animate too.
let last = performance.now();
function loop(now) {
  last = frame(now, last);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
