// world.js — the scrolling scenery and the three stages of the escape.
// Farmyard at dawn, the barn at noon, the kitchen at dusk: the palette and
// the props change as the turkey runs further from the chopping block.

import { GROUND_Y, STAGES, VIEW } from './config.js';

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.start) stage = s;
  return stage;
}

export function stageIndexFor(distance) {
  let idx = 0;
  STAGES.forEach((s, i) => { if (distance >= s.start) idx = i; });
  return idx;
}

// Deterministic scenery: each prop's place comes from its index, so the
// world looks the same every run and screenshots stay stable.
function propAt(i, layer) {
  const x = ((i * 397 + layer * 173) % 1400);
  return x;
}

export function drawWorld(c, distance, stageIdx, scrollX, time) {
  const stage = STAGES[stageIdx];
  const w = VIEW.width;
  const h = VIEW.height;

  // Sky.
  const sky = c.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  c.fillStyle = sky;
  c.fillRect(0, 0, w, GROUND_Y);

  // Sun, low and golden.
  c.fillStyle = 'rgba(255, 236, 170, 0.95)';
  c.beginPath();
  c.arc(820, 84, 34, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255, 236, 170, 0.35)';
  c.beginPath();
  c.arc(820, 84, 48 + Math.sin(time * 0.8) * 3, 0, Math.PI * 2);
  c.fill();

  // Drifting clouds.
  c.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((propAt(i, 1) - scrollX * 0.15) % 1100 + 1100) % 1100 - 80;
    const cy = 56 + i * 26;
    c.beginPath();
    c.ellipse(cx, cy, 44, 16, 0, 0, Math.PI * 2);
    c.ellipse(cx + 26, cy + 6, 30, 12, 0, 0, Math.PI * 2);
    c.fill();
  }

  // Distant hills / rooftops, parallax layer 1.
  c.fillStyle = stageIdx === 2 ? '#7a3b2e' : '#9c6b3f';
  for (let i = 0; i < 6; i++) {
    const hx = ((propAt(i, 2) - scrollX * 0.3) % 1200 + 1200) % 1200 - 120;
    c.beginPath();
    c.moveTo(hx, GROUND_Y);
    c.lineTo(hx + 90, GROUND_Y - 70 - (i % 3) * 22);
    c.lineTo(hx + 180, GROUND_Y);
    c.closePath();
    c.fill();
  }

  // Midground props, parallax layer 2 — different per stage.
  if (stageIdx === 0) {
    // Farmyard: fences and a red barn in the distance.
    for (let i = 0; i < 5; i++) {
      const fx = ((propAt(i, 3) - scrollX * 0.55) % 1300 + 1300) % 1300 - 150;
      c.fillStyle = '#8a5a2b';
      c.fillRect(fx, GROUND_Y - 44, 90, 6);
      c.fillRect(fx, GROUND_Y - 26, 90, 6);
      c.fillRect(fx + 6, GROUND_Y - 52, 6, 52);
      c.fillRect(fx + 78, GROUND_Y - 52, 6, 52);
    }
    const bx = ((900 - scrollX * 0.55) % 1600 + 1600) % 1600 - 300;
    c.fillStyle = '#a93226';
    c.fillRect(bx, GROUND_Y - 130, 170, 130);
    c.fillStyle = '#7b241c';
    c.beginPath();
    c.moveTo(bx - 12, GROUND_Y - 130);
    c.lineTo(bx + 85, GROUND_Y - 180);
    c.lineTo(bx + 182, GROUND_Y - 130);
    c.closePath();
    c.fill();
    c.fillStyle = '#f5f5f5';
    c.fillRect(bx + 62, GROUND_Y - 60, 46, 60);
  } else if (stageIdx === 1) {
    // Barn: hay bales and hanging lanterns.
    for (let i = 0; i < 5; i++) {
      const hx = ((propAt(i, 4) - scrollX * 0.55) % 1300 + 1300) % 1300 - 150;
      c.fillStyle = '#d9a441';
      c.beginPath();
      c.ellipse(hx + 30, GROUND_Y - 18, 34, 18, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#6e4423';
    for (let i = 0; i < 4; i++) {
      const lx = ((propAt(i, 5) - scrollX * 0.55) % 1200 + 1200) % 1200 - 100;
      c.fillRect(lx, 90, 4, 40);
      c.fillStyle = '#f6a821';
      c.beginPath();
      c.arc(lx + 2, 140, 10, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#6e4423';
    }
  } else {
    // Kitchen: windows, shelves and a hanging pan or two.
    c.fillStyle = '#3e2c1e';
    for (let i = 0; i < 3; i++) {
      const wx = ((propAt(i, 6) - scrollX * 0.55) % 1200 + 1200) % 1200 - 100;
      c.fillRect(wx, 70, 110, 130);
      c.fillStyle = '#f2c879';
      c.fillRect(wx + 10, 80, 90, 110);
      c.fillStyle = '#3e2c1e';
      c.fillRect(wx + 52, 80, 6, 110);
      c.fillRect(wx + 10, 130, 90, 6);
    }
    c.fillStyle = '#5d4037';
    c.fillRect(0, 230, w, 10);
    for (let i = 0; i < 5; i++) {
      const px = ((propAt(i, 7) - scrollX * 0.55) % 1200 + 1200) % 1200 - 100;
      c.fillStyle = '#37474f';
      c.beginPath();
      c.arc(px, 252, 16, 0, Math.PI);
      c.fill();
      c.fillRect(px - 2, 236, 4, 14);
    }
  }

  // Ground.
  c.fillStyle = stage.ground;
  c.fillRect(0, GROUND_Y, w, h - GROUND_Y);
  c.fillStyle = stage.groundTop;
  c.fillRect(0, GROUND_Y, w, 10);
  // Grass tufts / floorboards scrolling past.
  c.fillStyle = stageIdx === 2 ? '#4e3421' : '#7cb342';
  const step = 46;
  const off = scrollX % step;
  for (let x = -step; x < w + step; x += step) {
    const gx = x - off;
    if (stageIdx === 2) {
      c.fillRect(gx, GROUND_Y + 12, 3, 60);
    } else {
      c.beginPath();
      c.moveTo(gx, GROUND_Y + 10);
      c.lineTo(gx + 4, GROUND_Y - 2);
      c.lineTo(gx + 8, GROUND_Y + 10);
      c.closePath();
      c.fill();
    }
  }

  // Falling autumn leaves, everywhere.
  c.fillStyle = 'rgba(230, 126, 34, 0.8)';
  for (let i = 0; i < 8; i++) {
    const lx = (propAt(i, 8) + time * 30 * (1 + (i % 3) * 0.3) - scrollX * 0.2) % 1100;
    const ly = 40 + ((i * 61 + time * 24) % 380);
    c.save();
    c.translate(lx < 0 ? lx + 1100 : lx, ly);
    c.rotate(time * (i % 2 ? 1 : -1) + i);
    c.fillRect(-4, -2, 8, 4);
    c.restore();
  }
}
