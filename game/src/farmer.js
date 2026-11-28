// farmer.js — Farmer Bram, the chaser. He never stops coming.
// His gap behind the turkey is the game's real health bar: stumble and he
// closes in; run clean and you pull away. Catch the bird and dinner is served.

import { FARMER, GROUND_Y } from './config.js';

export function makeFarmer() {
  return {
    gap: FARMER.startGap, // px behind the turkey's shoulder
    runPhase: 0,
    shout: 0, // seconds left of a "COME BACK HERE!" shout
    shoutText: '',
  };
}

export function updateFarmer(f, dt, speed, cleanRunning) {
  f.runPhase += (dt * speed) / 30;
  if (f.runPhase > 1) f.runPhase -= 1;
  if (cleanRunning && f.gap < FARMER.maxGap) {
    f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.recoverRate * dt);
  }
  if (f.shout > 0) f.shout -= dt;
}

export function farmerStumble(f, shout) {
  f.gap = Math.max(FARMER.catchGap, f.gap - FARMER.stumbleCost);
  f.shout = 1.1;
  f.shoutText = shout;
}

export function farmerCaught(f) { return f.gap <= FARMER.catchGap; }

export function drawFarmer(c, f, turkeyX) {
  const x = turkeyX - 66 - f.gap;
  if (x < -140) return; // off screen, still gaining — the dread builds
  const y = GROUND_Y;
  const phase = f.runPhase * Math.PI * 2;
  const bob = Math.abs(Math.sin(phase)) * 4;

  c.save();
  // Legs: big boots pounding.
  c.strokeStyle = '#3b2a1a';
  c.lineWidth = 6;
  c.lineCap = 'round';
  const hipY = y - 34;
  c.beginPath();
  c.moveTo(x + 22, hipY);
  c.lineTo(x + 22 + Math.sin(phase) * 14, y - 2 - (Math.sin(phase) > 0 ? 8 : 0));
  c.moveTo(x + 40, hipY);
  c.lineTo(x + 40 + Math.sin(phase + Math.PI) * 14, y - 2 - (Math.sin(phase + Math.PI) > 0 ? 8 : 0));
  c.stroke();

  // Overalls.
  c.fillStyle = '#3a6ea5';
  c.fillRect(x + 12, y - 62 - bob, 40, 32);
  // Shirt.
  c.fillStyle = '#c0392b';
  c.fillRect(x + 10, y - 88 - bob, 44, 28);
  // Arms pumping, one hand clutching a carving knife.
  c.strokeStyle = '#c0392b';
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(x + 16, y - 82 - bob);
  c.lineTo(x + 2, y - 64 - bob + Math.sin(phase) * 8);
  c.moveTo(x + 48, y - 82 - bob);
  c.lineTo(x + 64, y - 66 - bob + Math.sin(phase + Math.PI) * 8);
  c.stroke();
  // The knife glints.
  c.save();
  c.translate(x + 64, y - 66 - bob + Math.sin(phase + Math.PI) * 8);
  c.rotate(0.7);
  c.fillStyle = '#dfe6ee';
  c.fillRect(-2, -22, 5, 20);
  c.beginPath();
  c.moveTo(-2, -22); c.lineTo(3, -22); c.lineTo(0.5, -30); c.closePath();
  c.fill();
  c.fillStyle = '#5a3a1a';
  c.fillRect(-3, -2, 7, 7);
  c.restore();

  // Head: red face, flat cap, moustache, fury.
  c.fillStyle = '#e8b48c';
  c.beginPath();
  c.arc(x + 32, y - 100 - bob, 15, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#2e4a2e';
  c.beginPath();
  c.arc(x + 32, y - 106 - bob, 15, Math.PI, 0);
  c.fill();
  c.fillRect(x + 16, y - 108 - bob, 34, 5);
  c.fillStyle = '#4a2c14';
  c.fillRect(x + 24, y - 96 - bob, 16, 4); // moustache
  // Angry eyes.
  c.fillStyle = '#222';
  c.fillRect(x + 24, y - 104 - bob, 4, 3);
  c.fillRect(x + 36, y - 104 - bob, 4, 3);

  c.restore();

  // Shout bubble when he closes in.
  if (f.shout > 0 && f.shoutText) {
    c.save();
    c.font = 'bold 15px Trebuchet MS, sans-serif';
    const w = c.measureText(f.shoutText).width + 18;
    const bx = Math.min(x + 10, 900 - w);
    const by = y - 150 - bob;
    c.globalAlpha = Math.min(1, f.shout * 2);
    c.fillStyle = '#fff';
    c.strokeStyle = '#333';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(bx, by, w, 26, 8);
    c.fill();
    c.stroke();
    c.fillStyle = '#b03030';
    c.fillText(f.shoutText, bx + 9, by + 18);
    c.restore();
  }
}
