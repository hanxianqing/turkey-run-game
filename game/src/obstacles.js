// obstacles.js — everything the turkey must jump, duck or eat.
// Obstacles scroll in from the right; corn and feathers reward the risk.

import { GROUND_Y, SPAWN } from './config.js';

let uid = 1;

export function makeObstacle(kind, x, stage) {
  const base = { id: uid++, kind, x, passed: false, nearMissed: false, seed: Math.random() * 10 };
  if (kind === 'hay') return { ...base, w: 74, h: 52, y: GROUND_Y - 52 };
  if (kind === 'fence') return { ...base, w: 46, h: 66, y: GROUND_Y - 66 };
  if (kind === 'pumpkin') return { ...base, w: 58, h: 44, y: GROUND_Y - 44 };
  if (kind === 'oven') return { ...base, w: 84, h: 104, y: GROUND_Y - 104 };
  // A carving knife on a rope: it swings low, duck under it or time a jump.
  return { ...base, kind: 'knife', w: 30, h: 74, y: GROUND_Y - 118, swing: 0 };
}

export function makePickup(kind, x, y) {
  return { id: uid++, kind, x, y, taken: false, bob: Math.random() * 6 };
}

// The knife is only dangerous at the bottom of its swing.
export function knifeBox(o, time) {
  const swing = Math.sin(time * 2.4 + o.seed) * 0.55;
  const bladeY = o.y + 44 + Math.sin(time * 2.4 + o.seed) * 26;
  return { x: o.x + 4, y: bladeY, w: o.w - 8, h: 30, swing };
}

export function obstacleBox(o, time) {
  if (o.kind === 'knife') return knifeBox(o, time);
  return { x: o.x + 6, y: o.y + 4, w: o.w - 12, h: o.h - 4 };
}

export function drawObstacle(c, o, time) {
  if (o.kind === 'hay') {
    c.fillStyle = '#d9a441';
    c.beginPath();
    c.ellipse(o.x + o.w / 2, o.y + o.h - 8, o.w / 2, o.h / 2 - 4, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#b07f2a';
    c.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(o.x + o.w / 2 + i * 16, o.y + 6);
      c.quadraticCurveTo(o.x + o.w / 2 + i * 22, o.y + o.h / 2, o.x + o.w / 2 + i * 14, o.y + o.h - 10);
      c.stroke();
    }
    c.fillStyle = '#8a5a2b';
    c.fillRect(o.x + 4, o.y + o.h - 12, o.w - 8, 5);
  } else if (o.kind === 'fence') {
    c.fillStyle = '#7a5230';
    c.fillRect(o.x + 4, o.y + 8, 8, o.h - 8);
    c.fillRect(o.x + o.w - 12, o.y + 8, 8, o.h - 8);
    c.fillRect(o.x, o.y + 12, o.w, 9);
    c.fillRect(o.x, o.y + 34, o.w, 9);
    c.fillStyle = '#5d3d22';
    c.fillRect(o.x + 2, o.y + 4, 12, 6);
    c.fillRect(o.x + o.w - 14, o.y + 4, 12, 6);
  } else if (o.kind === 'pumpkin') {
    c.fillStyle = '#e8722a';
    c.beginPath();
    c.ellipse(o.x + o.w / 2, o.y + o.h / 2 + 4, o.w / 2, o.h / 2 - 2, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#c85a17';
    c.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.ellipse(o.x + o.w / 2 + i * 12, o.y + o.h / 2 + 4, 10, o.h / 2 - 4, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = '#2e7d32';
    c.fillRect(o.x + o.w / 2 - 3, o.y - 6, 6, 12);
  } else if (o.kind === 'oven') {
    // The oven: hot, tall, and exactly where dinner gets made.
    c.fillStyle = '#4a4a52';
    c.fillRect(o.x, o.y, o.w, o.h);
    c.fillStyle = '#33333a';
    c.fillRect(o.x + 6, o.y + 10, o.w - 12, 34);
    // Fire glow in the window.
    const flick = 0.6 + Math.sin(time * 9 + o.seed) * 0.25;
    c.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flick)}, 30, ${flick})`;
    c.fillRect(o.x + 10, o.y + 14, o.w - 20, 26);
    c.fillStyle = '#dfe6ee';
    c.fillRect(o.x + 8, o.y + 52, o.w - 16, 6);
    c.fillStyle = '#888';
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(o.x + 18 + i * 24, o.y + 66, 5, 0, Math.PI * 2);
      c.fill();
    }
    // Chimney smoke.
    c.fillStyle = 'rgba(200,200,200,0.5)';
    c.beginPath();
    c.arc(o.x + o.w - 14 + Math.sin(time * 2 + o.seed) * 6, o.y - 14, 7, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(o.x + o.w - 18 + Math.sin(time * 2 + o.seed) * 8, o.y - 30, 5, 0, Math.PI * 2);
    c.fill();
  } else if (o.kind === 'knife') {
    const box = knifeBox(o, time);
    // Rope from the top of the screen.
    c.strokeStyle = '#8a6d3b';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(o.x + o.w / 2, 0);
    c.lineTo(o.x + o.w / 2 + box.swing * 30, box.y + 4);
    c.stroke();
    // The blade.
    c.save();
    c.translate(o.x + o.w / 2 + box.swing * 30, box.y + 4);
    c.rotate(box.swing * 0.5);
    c.fillStyle = '#e8eef5';
    c.beginPath();
    c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(6, 26); c.lineTo(0, 34); c.lineTo(-6, 26);
    c.closePath();
    c.fill();
    c.strokeStyle = '#9aa5b1';
    c.lineWidth = 1.5;
    c.stroke();
    c.fillStyle = '#5a3a1a';
    c.fillRect(-4, -8, 8, 10);
    c.restore();
  }
}

export function drawPickup(c, p, time) {
  const bobY = Math.sin(time * 3 + p.bob) * 4;
  if (p.kind === 'corn') {
    c.save();
    c.translate(p.x + 14, p.y + 14 + bobY);
    c.rotate(0.5);
    c.fillStyle = '#f7c948';
    c.beginPath();
    c.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#e0a92e';
    for (let r = -1; r <= 1; r++) {
      for (let col = -1; col <= 1; col++) {
        c.beginPath();
        c.arc(col * 4, r * 8, 2, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.fillStyle = '#4caf50';
    c.beginPath();
    c.moveTo(-8, 12); c.lineTo(-14, 22); c.lineTo(-4, 16);
    c.moveTo(8, 12); c.lineTo(14, 22); c.lineTo(4, 16);
    c.fill();
    c.restore();
  } else {
    // Golden feather: rare, worth a fortune, grants a burst of courage.
    const glow = 0.5 + Math.sin(time * 5) * 0.3;
    c.save();
    c.globalAlpha = glow;
    c.fillStyle = '#ffd54f';
    c.beginPath();
    c.arc(p.x + 14, p.y + 14 + bobY, 20, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.save();
    c.translate(p.x + 14, p.y + 14 + bobY);
    c.rotate(-0.6);
    c.fillStyle = '#ffb300';
    c.beginPath();
    c.ellipse(0, 0, 7, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#fff8e1';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -14); c.lineTo(0, 14);
    c.stroke();
    c.restore();
  }
}

// Pick the next obstacle kind for a stage, weighted toward its list.
export function pickKind(stage, rng) {
  const kinds = stage.kinds;
  let kind = kinds[Math.floor(rng() * kinds.length)];
  if (kind === 'knife' && rng() > stage.knifeChance + 0.25) {
    kind = kinds[Math.floor(rng() * (kinds.length - 1))];
  }
  return kind;
}

export { SPAWN };
