// input.js — keyboard and mouse, in one place.
// The game polls `held` keys each frame and consumes `pressed` edges once.

import { KEYS } from './config.js';

const held = new Set();
const pressed = new Set();
let mouse = { x: 0, y: 0, clicked: false, down: false };

function keyOf(e) { return e.code; }

export function initInput(canvas, onFirstGesture) {
  window.addEventListener('keydown', (e) => {
    if (KEYS.jump.includes(e.code) || e.code === 'Space') e.preventDefault();
    if (!e.repeat) pressed.add(keyOf(e));
    held.add(keyOf(e));
    if (onFirstGesture) onFirstGesture();
  });
  window.addEventListener('keyup', (e) => held.delete(keyOf(e)));
  window.addEventListener('blur', () => { held.clear(); mouse.down = false; });

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
    mouse.clicked = true;
    mouse.down = true;
    if (onFirstGesture) onFirstGesture();
  });
  canvas.addEventListener('pointerup', () => { mouse.down = false; });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
  });
}

export function isHeld(action) {
  const list = KEYS[action] || [];
  return list.some((k) => held.has(k));
}

// True once, on the frame the key went down. Call after reading it.
export function wasPressed(action) {
  const list = KEYS[action] || [];
  return list.some((k) => pressed.has(k));
}

export function consumePressed() { pressed.clear(); }

export function mouseClicked() { return mouse.clicked; }
export function mousePos() { return { x: mouse.x, y: mouse.y }; }
export function mouseDown() { return mouse.down; }
export function consumeClick() { mouse.clicked = false; }
