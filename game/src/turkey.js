// turkey.js — Giblet, the turkey. Physics, animation and drawing.
// Everything is drawn with canvas paths: no image assets anywhere.

import { GROUND_Y, TURKEY } from './config.js';

export function makeTurkey() {
  return {
    x: TURKEY.x,
    y: GROUND_Y - TURKEY.height, // top of the bird
    vy: 0,
    grounded: true,
    ducking: false,
    runPhase: 0, // legs cycle 0..1
    squash: 0, // landing squash timer, seconds
    blink: 0,
    invulnerable: 0, // seconds of feather protection left
  };
}

export function updateTurkey(t, dt, speed, moveDir) {
  // Nudge forward/back with A/D or arrow keys, inside a safe band.
  t.x += moveDir * 170 * dt;
  if (t.x < TURKEY.minX) t.x = TURKEY.minX;
  if (t.x > TURKEY.maxX) t.x = TURKEY.maxX;

  if (t.grounded) {
    t.runPhase += (dt * speed) / 34;
    if (t.runPhase > 1) t.runPhase -= 1;
  }
  if (t.squash > 0) t.squash -= dt;
  if (t.blink > 0) t.blink -= dt;
  if (t.invulnerable > 0) t.invulnerable -= dt;

  if (!t.grounded) {
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    const floor = GROUND_Y - currentHeight(t);
    if (t.y >= floor) {
      t.y = floor;
      t.vy = 0;
      t.grounded = true;
      t.squash = 0.12;
    }
  }
}

export function tryJump(t) {
  if (!t.grounded) return false;
  t.vy = TURKEY.jumpVelocity;
  t.grounded = false;
  t.ducking = false;
  return true;
}

export function currentHeight(t) {
  return t.ducking ? TURKEY.duckHeight : TURKEY.height;
}

// The turkey's hit box: a little forgiving, so near misses feel fair.
export function turkeyBox(t) {
  const h = currentHeight(t);
  return {
    x: t.x + 8,
    y: t.y + (TURKEY.height - h) + 6,
    w: TURKEY.width - 18,
    h: h - 8,
  };
}

function drawLegs(c, t, h) {
  const phase = t.runPhase * Math.PI * 2;
  const lift = t.grounded ? Math.abs(Math.sin(phase)) * 10 : 4;
  c.strokeStyle = '#e8862e';
  c.lineWidth = 4;
  c.lineCap = 'round';
  const hipY = t.y + h - 6;
  // Two legs, out of phase; tucked up while airborne.
  c.beginPath();
  c.moveTo(t.x + 24, hipY);
  c.lineTo(t.x + 24 + Math.sin(phase) * 10, hipY + 14 - (Math.sin(phase) > 0 ? lift : 0));
  c.moveTo(t.x + 40, hipY);
  c.lineTo(t.x + 40 + Math.sin(phase + Math.PI) * 10, hipY + 14 - (Math.sin(phase + Math.PI) > 0 ? lift : 0));
  c.stroke();
}

export function drawTurkey(c, t) {
  const h = currentHeight(t);
  const squashK = t.squash > 0 ? 1 - (t.squash / 0.12) * 0.18 : 1;
  const blinkOn = t.invulnerable > 0 && Math.floor(performance.now() / 90) % 2 === 0;
  if (blinkOn) c.globalAlpha = 0.45;

  c.save();
  c.translate(t.x + TURKEY.width / 2, t.y + h);
  c.scale(1, squashK);
  c.translate(-(t.x + TURKEY.width / 2), -(t.y + h));

  drawLegs(c, t, h);

  // Tail fan: five brown feathers fanning up behind.
  c.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.translate(t.x + 12, t.y + 16);
    c.rotate(i * 0.32 - 0.5);
    c.beginPath();
    c.ellipse(0, -22, 7, 22, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = i === 0 ? '#c98a3d' : '#7a4a21';
    c.beginPath();
    c.ellipse(0, -22, 3.5, 14, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#7a4a21';
    c.restore();
  }

  // Body: a plump brown oval.
  c.fillStyle = '#8a5a2b';
  c.beginPath();
  c.ellipse(t.x + 34, t.y + h - 24, 24, 22, 0, 0, Math.PI * 2);
  c.fill();
  // Wing.
  c.fillStyle = '#6e4423';
  c.beginPath();
  c.ellipse(t.x + 32, t.y + h - 22, 13, 15, -0.4, 0, Math.PI * 2);
  c.fill();

  // Neck and head, held high and proud.
  c.strokeStyle = '#8a5a2b';
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(t.x + 48, t.y + h - 38);
  c.quadraticCurveTo(t.x + 56, t.y + 18, t.x + 52, t.y + 8);
  c.stroke();
  // Head.
  c.fillStyle = '#d94f3d';
  c.beginPath();
  c.arc(t.x + 52, t.y + 6, 11, 0, Math.PI * 2);
  c.fill();
  // Beak.
  c.fillStyle = '#f6a821';
  c.beginPath();
  c.moveTo(t.x + 60, t.y + 4);
  c.lineTo(t.x + 71, t.y + 8);
  c.lineTo(t.x + 60, t.y + 12);
  c.closePath();
  c.fill();
  // Wattle.
  c.fillStyle = '#c0392b';
  c.beginPath();
  c.ellipse(t.x + 57, t.y + 14, 3, 6, 0.3, 0, Math.PI * 2);
  c.fill();
  // Eye: wide, panicked, always watching the farmer.
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(t.x + 54, t.y + 2, 4, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#222';
  c.beginPath();
  c.arc(t.x + 55, t.y + 2, 2, 0, Math.PI * 2);
  c.fill();

  c.restore();
  c.globalAlpha = 1;
}
