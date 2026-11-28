// render.js — the HUD and every screen: title, how-to, pause, caught,
// escaped. Buttons are canvas rectangles the game hit-tests with the mouse.

import { FARMER, PLAYER, VIEW } from './config.js';

const FONT = 'Trebuchet MS, Verdana, sans-serif';

export function button(c, x, y, w, h, label, hot) {
  c.save();
  c.fillStyle = hot ? '#ff8f00' : '#e65100';
  c.strokeStyle = '#fff';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(x, y, w, h, 12);
  c.fill();
  c.stroke();
  c.fillStyle = '#fff';
  c.font = `bold 22px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(label, x + w / 2, y + h / 2 + 1);
  c.restore();
  return { x, y, w, h };
}

export function inside(b, mx, my) {
  return mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
}

function panel(c, x, y, w, h) {
  c.save();
  c.fillStyle = 'rgba(43, 26, 18, 0.88)';
  c.strokeStyle = '#f6a821';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(x, y, w, h, 16);
  c.fill();
  c.stroke();
  c.restore();
}

function titleText(c, text, y, size, color, stroke = true) {
  c.save();
  c.font = `bold ${size}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (stroke) {
    c.lineWidth = 7;
    c.strokeStyle = 'rgba(60, 20, 5, 0.9)';
    c.strokeText(text, VIEW.width / 2, y);
  }
  c.fillStyle = color;
  c.fillText(text, VIEW.width / 2, y);
  c.restore();
}

export function drawTitle(c, best, muted, time, mouse) {
  // Warm title backdrop: sky gradient + big sun + ground.
  const sky = c.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, '#f7b733');
  sky.addColorStop(1, '#fceabb');
  c.fillStyle = sky;
  c.fillRect(0, 0, 960, 540);
  c.fillStyle = '#fff3c4';
  c.beginPath();
  c.arc(810, 90, 40, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#8a5a2b';
  c.fillRect(0, 452, 960, 88);
  c.fillStyle = '#a9743f';
  c.fillRect(0, 452, 960, 10);

  // A proud turkey, centre stage, bobbing gently.
  const bob = Math.sin(time * 2) * 6;
  c.save();
  c.translate(480, 300 + bob);
  c.scale(1.7, 1.7);
  c.translate(-34, -30);
  // Reuse the turkey's own silhouette, drawn large.
  c.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.translate(12, 16);
    c.rotate(i * 0.32 - 0.5);
    c.beginPath(); c.ellipse(0, -22, 7, 22, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  c.fillStyle = '#8a5a2b';
  c.beginPath(); c.ellipse(34, 34, 24, 22, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6e4423';
  c.beginPath(); c.ellipse(32, 36, 13, 15, -0.4, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a5a2b';
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(48, 20); c.quadraticCurveTo(56, 18, 52, 8); c.stroke();
  c.fillStyle = '#d94f3d';
  c.beginPath(); c.arc(52, 6, 11, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f6a821';
  c.beginPath(); c.moveTo(60, 4); c.lineTo(71, 8); c.lineTo(60, 12); c.closePath(); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(54, 2, 4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#222';
  c.beginPath(); c.arc(55, 2, 2, 0, Math.PI * 2); c.fill();
  c.restore();

  titleText(c, "GIBLET'S GREAT ESCAPE", 92, 52, '#fff3c4');
  titleText(c, 'A Thanksgiving turkey run — outrun the farmer, dodge the oven,', 150, 19, '#fff', false);
  titleText(c, 'duck the carving knife, and make it to the wild woods!', 174, 19, '#fff', false);

  const start = button(c, 330, 380, 300, 56, '▶  START THE RUN', inside({ x: 330, y: 380, w: 300, h: 56 }, mouse.x, mouse.y));
  const how = button(c, 300, 446, 170, 42, 'HOW TO PLAY', inside({ x: 300, y: 446, w: 170, h: 42 }, mouse.x, mouse.y));
  const snd = button(c, 490, 446, 170, 42, muted ? 'SOUND: OFF' : 'SOUND: ON', inside({ x: 490, y: 446, w: 170, h: 42 }, mouse.x, mouse.y));
  c.save();
  c.font = `16px ${FONT}`;
  c.textAlign = 'center';
  c.fillStyle = '#ffe9b0';
  c.fillText('SPACE / CLICK to jump  •  ↓ to duck  •  ← → to hurry or hold back', 480, 516);
  if (best > 0) c.fillText(`Best escape so far: ${best.toLocaleString()} points`, 480, 52);
  c.restore();
  return { start, how, snd };
}

export function drawHowTo(c, mouse) {
  panel(c, 180, 70, 600, 400);
  titleText(c, 'HOW TO PLAY', 112, 34, '#ffd54f');
  const lines = [
    ['🏃 RUN', 'The turkey runs on its own. The farmer is right behind you.'],
    ['␣ / CLICK', 'JUMP — over hay bales, fences, pumpkins and the oven.'],
    ['↓  /  S', 'DUCK — slide under the swinging carving knife.'],
    ['←  →  /  A D', 'Ease back or push ahead to line up a jump.'],
    ['🌽 CORN', '+50 points, and the farmer falls a little behind.'],
    ['🪶 GOLD FEATHER', '+200 points, a burst of speed, and a heart back.'],
    ['⚠️ STUMBLE', 'Trip on anything and the farmer closes in — 3 hearts gone and you are dinner.'],
    ['🏆 ESCAPE', 'Reach 1000 m through farmyard, barn and kitchen to win.'],
    ['P pause  •  M mute  •  R restart'],
  ];
  c.save();
  c.font = `17px ${FONT}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  lines.forEach(([k, v], i) => {
    const y = 156 + i * 34;
    c.fillStyle = '#ffd54f';
    c.fillText(k, 210, y);
    c.fillStyle = '#fff';
    c.fillText(v, 400, y);
  });
  c.restore();
  return button(c, 380, 418, 200, 44, 'GOT IT!', inside({ x: 380, y: 418, w: 200, h: 44 }, mouse.x, mouse.y));
}

export function drawHUD(c, state) {
  const { score, distance, hearts, stageName, speed, farmerGap, featherTime } = state;
  c.save();
  // Top bar.
  c.fillStyle = 'rgba(43, 26, 18, 0.55)';
  c.fillRect(0, 0, VIEW.width, 52);
  c.font = `bold 22px ${FONT}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillStyle = '#fff';
  c.fillText(`SCORE ${score.toLocaleString()}`, 16, 26);
  c.fillStyle = '#ffd54f';
  c.fillText(`${Math.floor(distance)} m`, 250, 26);
  c.fillStyle = '#fff';
  c.font = `bold 17px ${FONT}`;
  c.fillText(stageName, 380, 26);

  // Hearts.
  for (let i = 0; i < PLAYER.hearts; i++) {
    const hx = 560 + i * 34;
    c.fillStyle = i < hearts ? '#e53935' : 'rgba(255,255,255,0.25)';
    c.beginPath();
    c.arc(hx + 8, 22, 8, 0, Math.PI * 2);
    c.arc(hx + 20, 22, 8, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(hx + 1, 26); c.lineTo(hx + 28, 26); c.lineTo(hx + 14, 40);
    c.closePath();
    c.fill();
  }

  // Farmer proximity: the red bar that means trouble.
  c.fillStyle = 'rgba(255,255,255,0.25)';
  c.beginPath(); c.roundRect(700, 14, 130, 20, 10); c.fill();
  const frac = Math.max(0, Math.min(1, farmerGap / FARMER.maxGap));
  c.fillStyle = frac > 0.5 ? '#66bb6a' : frac > 0.25 ? '#ffa726' : '#e53935';
  c.beginPath(); c.roundRect(700, 14, 130 * frac, 20, 10); c.fill();
  c.fillStyle = '#fff';
  c.font = `bold 13px ${FONT}`;
  c.fillText('FARMER', 700, 46);
  c.textAlign = 'right';
  c.fillText(`${Math.round(speed * 3.6 / 10)} km/h`, 944, 26);
  c.textAlign = 'left';
  if (featherTime > 0) {
    c.fillStyle = '#ffd54f';
    c.font = `bold 15px ${FONT}`;
    c.fillText('🪶 FEATHER RUSH!', 16, 72);
  }
  c.restore();
}

export function drawPaused(c, mouse) {
  c.save();
  c.fillStyle = 'rgba(20, 10, 5, 0.6)';
  c.fillRect(0, 0, VIEW.width, VIEW.height);
  c.restore();
  panel(c, 280, 150, 400, 220);
  titleText(c, 'PAUSED', 200, 40, '#ffd54f');
  c.save();
  c.font = `18px ${FONT}`;
  c.textAlign = 'center';
  c.fillStyle = '#fff';
  c.fillText('The farmer waits. He is patient. He is hungry.', 480, 250);
  c.restore();
  const resume = button(c, 330, 280, 300, 48, 'RESUME  (P)', inside({ x: 330, y: 280, w: 300, h: 48 }, mouse.x, mouse.y));
  const quit = button(c, 330, 336, 300, 40, 'QUIT TO TITLE', inside({ x: 330, y: 336, w: 300, h: 40 }, mouse.x, mouse.y));
  return { resume, quit };
}

export function drawEnd(c, kind, stats, best, mouse) {
  c.save();
  c.fillStyle = kind === 'escaped' ? 'rgba(20, 60, 20, 0.55)' : 'rgba(40, 10, 5, 0.6)';
  c.fillRect(0, 0, VIEW.width, VIEW.height);
  c.restore();
  panel(c, 210, 90, 540, 360);
  if (kind === 'escaped') {
    titleText(c, '🎉 YOU ESCAPED!', 150, 44, '#aeea00');
    titleText(c, 'Giblet made it to the wild woods.', 200, 19, '#fff', false);
    titleText(c, 'No turkey dinner this year!', 226, 19, '#fff', false);
  } else {
    titleText(c, 'CAUGHT!', 150, 48, '#ff7043');
    titleText(c, 'Farmer Bram got his turkey.', 200, 19, '#fff', false);
    titleText(c, 'Thanksgiving dinner is served… and it is you.', 226, 19, '#fff', false);
  }
  c.save();
  c.font = `20px ${FONT}`;
  c.textAlign = 'center';
  c.fillStyle = '#ffd54f';
  c.fillText(`SCORE  ${stats.score.toLocaleString()}`, 480, 286);
  c.fillStyle = '#fff';
  c.fillText(`Distance  ${Math.floor(stats.distance)} m   •   Corn  ${stats.corn}   •   Near misses  ${stats.nearMiss}`, 480, 318);
  c.fillText(`Best  ${best.toLocaleString()}`, 480, 346);
  c.restore();
  const again = button(c, 300, 372, 360, 50, kind === 'escaped' ? 'RUN AGAIN  (R)' : 'TRY AGAIN  (R)', inside({ x: 300, y: 372, w: 360, h: 50 }, mouse.x, mouse.y));
  const title = button(c, 380, 430, 200, 36, 'TITLE SCREEN', inside({ x: 380, y: 430, w: 200, h: 36 }, mouse.x, mouse.y));
  return { again, title };
}
