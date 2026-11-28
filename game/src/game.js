// game.js — the state machine and the run itself: spawning, collisions,
// scoring, difficulty, and the farmer's slow, hungry advance.

import { GROUND_Y, PLAYER, SPAWN, STAGES, TURKEY, FARMER, VIEW } from './config.js';
import { drawWorld, stageFor, stageIndexFor } from './world.js';
import { drawObstacle, drawPickup, makeObstacle, makePickup, obstacleBox, pickKind } from './obstacles.js';
import { drawFarmer, farmerCaught, farmerStumble, makeFarmer, updateFarmer } from './farmer.js';
import { currentHeight, drawTurkey, makeTurkey, tryJump, turkeyBox, updateTurkey } from './turkey.js';
import { drawEnd, drawHUD, drawHowTo, drawPaused, drawTitle, inside } from './render.js';
import {
  isHeld, wasPressed, consumePressed, mouseClicked, mousePos, consumeClick,
} from './input.js';
import * as sfx from './audio.js';

export const STATES = { TITLE: 'title', HOWTO: 'howto', PLAY: 'play', PAUSE: 'pause', CAUGHT: 'caught', ESCAPED: 'escaped' };

const SHOUTS = ['COME BACK HERE!', 'THAT IS MY DINNER!', 'GET BACK HERE, BIRD!', 'THANKSGIVING IS COMING!'];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadBest() {
  try { return Number(window.localStorage.getItem('giblet-best') || 0) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { window.localStorage.setItem('giblet-best', String(v)); } catch { /* private mode: best lives in memory only */ }
}

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const statusEl = document.getElementById('status');
  let seed = 1;
  try {
    const q = new URLSearchParams(window.location.search);
    const s = Number(q.get('seed'));
    if (Number.isFinite(s) && s !== 0) seed = Math.abs(Math.floor(s));
  } catch { /* no query: default seed */ }

  const game = {
    state: STATES.TITLE,
    time: 0,
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    obstacles: [],
    pickups: [],
    score: 0,
    scoreF: 0, // float accumulator; score is its floor
    distance: 0,
    scrollX: 0,
    speed: TURKEY.runSpeed,
    hearts: PLAYER.hearts,
    corn: 0,
    nearMiss: 0,
    featherTime: 0,
    spawnIn: 500,
    nextFeatherAt: SPAWN.featherEvery,
    stageIdx: 0,
    rng: mulberry32(seed),
    cleanTime: 0,
    best: loadBest(),
    buttons: {},
    statusEl,
    statusText: '',
    endless: false,
  };

  function setStatus(text) {
    game.statusText = text;
    if (statusEl) statusEl.textContent = text;
  }

  function resetRun() {
    game.turkey = makeTurkey();
    game.farmer = makeFarmer();
    game.obstacles = [];
    game.pickups = [];
    game.score = 0;
    game.scoreF = 0;
    game.distance = 0;
    game.scrollX = 0;
    game.speed = TURKEY.runSpeed;
    game.hearts = PLAYER.hearts;
    game.corn = 0;
    game.nearMiss = 0;
    game.featherTime = 0;
    game.spawnIn = 520;
    game.nextFeatherAt = SPAWN.featherEvery;
    game.stageIdx = 0;
    game.rng = mulberry32(seed + Math.floor(Math.random() * 100000));
    game.cleanTime = 0;
    game.endless = false;
  }

  function startRun() {
    resetRun();
    game.state = STATES.PLAY;
    sfx.unlockAudio();
    sfx.startMusic();
    sfx.sfxGobble();
    setStatus('Running! Jump the obstacles, duck the knife, outrun the farmer.');
  }

  function endRun(kind) {
    game.state = kind;
    sfx.stopMusic();
    if (game.score > game.best) {
      game.best = game.score;
      saveBest(game.best);
    }
    if (kind === STATES.CAUGHT) {
      sfx.sfxCaught();
      setStatus(`Caught! Score ${game.score}. Press R to try again.`);
    } else {
      sfx.sfxEscape();
      setStatus(`Escaped! Score ${game.score}. Press R to run again.`);
    }
  }

  function spawnObstacle() {
    const stage = STAGES[game.stageIdx];
    const kind = pickKind(stage, game.rng);
    const x = VIEW.width + 40;
    game.obstacles.push(makeObstacle(kind, x, game.stageIdx));
    // Corn trails reward the jump: a little arc over low obstacles.
    if (game.rng() < SPAWN.cornChance && kind !== 'oven') {
      const cy = kind === 'knife' ? GROUND_Y - 150 : GROUND_Y - 110;
      for (let i = 0; i < 3; i++) {
        game.pickups.push(makePickup('corn', x + 10 + i * 34, cy - Math.abs(i - 1) * 26));
      }
    }
    if (game.distance >= game.nextFeatherAt) {
      game.pickups.push(makePickup('feather', x + 130, GROUND_Y - 190));
      game.nextFeatherAt += SPAWN.featherEvery;
    }
    const gap = stage.spawnGap;
    game.spawnIn = gap[0] + game.rng() * (gap[1] - gap[0]);
  }

  function stumble() {
    game.hearts -= 1;
    farmerStumble(game.farmer, SHOUTS[Math.floor(game.rng() * SHOUTS.length)]);
    game.turkey.invulnerable = 1.2;
    game.cleanTime = 0;
    sfx.sfxStumble();
    if (game.hearts <= 0 || farmerCaught(game.farmer)) {
      endRun(STATES.CAUGHT);
    }
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function updatePlay(dt) {
    const t = game.turkey;
    // Ducking: hold Down/S while grounded.
    t.ducking = isHeld('duck') && t.grounded;
    if (wasPressed('jump') || mouseClicked()) {
      if (tryJump(t)) sfx.sfxJump();
      consumeClick();
    }
    const moveDir = (isHeld('right') ? 1 : 0) - (isHeld('left') ? 1 : 0);

    // Speed grows with distance and with the stage; a feather adds a burst.
    const stage = STAGES[game.stageIdx];
    const target = Math.min(
      TURKEY.maxSpeed,
      stage.speed + game.distance * 0.12 + (game.featherTime > 0 ? 120 : 0),
    );
    game.speed += (target - game.speed) * Math.min(1, dt * 0.8);
    if (game.featherTime > 0) game.featherTime -= dt;

    updateTurkey(t, dt, game.speed, moveDir);

    const dx = game.speed * dt;
    game.scrollX += dx;
    game.distance += dx / 38; // ~38 px per metre
    game.scoreF += (dx / 38) * PLAYER.metreScore;
    game.score = Math.floor(game.scoreF);
    game.cleanTime += dt;

    // Stage changes, with a little fanfare.
    const idx = stageIndexFor(game.distance);
    if (idx !== game.stageIdx) {
      game.stageIdx = idx;
      sfx.sfxStage();
      setStatus(`${STAGES[idx].name} — the farmer is not giving up.`);
    }

    // Escape! (or keep running forever, if the player chooses.)
    if (!game.endless && game.distance >= PLAYER.escapeDistance) {
      endRun(STATES.ESCAPED);
      return;
    }

    // Spawn and scroll obstacles.
    game.spawnIn -= dx;
    if (game.spawnIn <= 0) spawnObstacle();
    for (const o of game.obstacles) o.x -= dx;
    for (const p of game.pickups) p.x -= dx;
    game.obstacles = game.obstacles.filter((o) => o.x > -160);
    game.pickups = game.pickups.filter((p) => p.x > -60 && !p.taken);

    const tBox = turkeyBox(t);
    const now = game.time;

    // Obstacles: collision, near miss, passing.
    for (const o of game.obstacles) {
      const box = obstacleBox(o, now);
      if (!o.passed && o.x + o.w < t.x) {
        o.passed = true;
        // Near miss: cleared it by a whisker — bonus points for nerve.
        // Feet within 30 px above the obstacle's top (or head within 30 px
        // below a swinging blade) is a close call; a big safe jump is not.
        const feetGap = box.y - (tBox.y + tBox.h);
        const headGap = tBox.y - (box.y + box.h);
        const close = (feetGap >= -6 && feetGap <= 30) || (headGap >= -6 && headGap <= 30);
        if (!o.nearMissed && close && t.invulnerable <= 0) {
          game.score += PLAYER.nearMissScore;
          game.scoreF += PLAYER.nearMissScore;
          game.nearMiss += 1;
          o.nearMissed = true;
          sfx.sfxNearMiss();
        }
      }
      if (t.invulnerable <= 0 && boxesOverlap(tBox, box)) {
        stumble();
        o.passed = true; // one stumble per obstacle, never a double hit
        if (game.state !== STATES.PLAY) return;
      }
    }

    // Pickups.
    for (const p of game.pickups) {
      const box = { x: p.x, y: p.y, w: 28, h: 28 };
      if (!p.taken && boxesOverlap(tBox, box)) {
        p.taken = true;
        if (p.kind === 'corn') {
          game.scoreF += PLAYER.cornScore;
          game.score = Math.floor(game.scoreF);
          game.corn += 1;
          game.farmer.gap = Math.min(FARMER.maxGap, game.farmer.gap + FARMER.cornBonus);
          sfx.sfxCorn();
        } else {
          game.scoreF += PLAYER.featherScore;
          game.score = Math.floor(game.scoreF);
          game.featherTime = 3;
          t.invulnerable = 2;
          game.hearts = Math.min(PLAYER.hearts, game.hearts + 1);
          sfx.sfxFeather();
        }
      }
    }

    updateFarmer(game.farmer, dt, game.speed, game.cleanTime > 2);
    if (farmerCaught(game.farmer)) endRun(STATES.CAUGHT);
  }

  function clickButtons(map) {
    if (!mouseClicked()) return null;
    const m = mousePos();
    for (const [name, b] of Object.entries(map)) {
      if (b && inside(b, m.x, m.y)) {
        consumeClick();
        sfx.sfxClick();
        return name;
      }
    }
    consumeClick();
    return null;
  }

  function update(dt) {
    game.time += dt;
    const m = mousePos();

    switch (game.state) {
      case STATES.TITLE: {
        game.buttons = drawTitle(ctx, game.best, sfx.isMuted(), game.time, m);
        if (wasPressed('jump') || wasPressed('restart')) { startRun(); break; }
        const hit = clickButtons(game.buttons);
        if (hit === 'start') startRun();
        else if (hit === 'how') game.state = STATES.HOWTO;
        else if (hit === 'snd') {
          if (sfx.toggleMute()) sfx.stopMusic(); else sfx.startMusic();
        }
        break;
      }
      case STATES.HOWTO: {
        drawWorld(ctx, 0, 0, 0, game.time);
        game.buttons = { back: drawHowTo(ctx, m) };
        if (wasPressed('jump') || wasPressed('restart')) startRun();
        else if (clickButtons(game.buttons) === 'back') game.state = STATES.TITLE;
        break;
      }
      case STATES.PLAY: {
        if (wasPressed('pause')) {
          game.state = STATES.PAUSE;
          sfx.stopMusic();
          setStatus('Paused.');
          break;
        }
        if (wasPressed('mute')) sfx.toggleMute();
        updatePlay(dt);
        break;
      }
      case STATES.PAUSE: {
        if (wasPressed('pause') || wasPressed('jump')) {
          game.state = STATES.PLAY;
          sfx.startMusic();
          break;
        }
        const hit = clickButtons(game.buttons);
        if (hit === 'resume') { game.state = STATES.PLAY; sfx.startMusic(); }
        else if (hit === 'quit') game.state = STATES.TITLE;
        break;
      }
      case STATES.CAUGHT:
      case STATES.ESCAPED: {
        if (wasPressed('restart') || wasPressed('jump')) { startRun(); break; }
        const hit = clickButtons(game.buttons);
        if (hit === 'again') startRun();
        else if (hit === 'title') game.state = STATES.TITLE;
        break;
      }
      default:
        break;
    }
    consumePressed();
  }

  function render() {
    const t = game.turkey;
    if (game.state === STATES.TITLE || game.state === STATES.HOWTO) {
      // Title and how-to draw their own backdrops in update(); nothing here.
      return;
    }
    const stage = stageFor(game.distance);
    drawWorld(ctx, game.distance, game.stageIdx, game.scrollX, game.time);
    for (const p of game.pickups) drawPickup(ctx, p, game.time);
    for (const o of game.obstacles) drawObstacle(ctx, o, game.time);
    drawFarmer(ctx, game.farmer, t.x);
    drawTurkey(ctx, t);

    if (game.state === STATES.PLAY) {
      drawHUD(ctx, {
        score: game.score,
        distance: game.distance,
        hearts: game.hearts,
        stageName: stage.name,
        speed: game.speed,
        farmerGap: game.farmer.gap,
        featherTime: game.featherTime,
      });
    } else if (game.state === STATES.PAUSE) {
      drawHUD(ctx, {
        score: game.score,
        distance: game.distance,
        hearts: game.hearts,
        stageName: stage.name,
        speed: game.speed,
        farmerGap: game.farmer.gap,
        featherTime: game.featherTime,
      });
      game.buttons = drawPaused(ctx, mousePos());
    } else if (game.state === STATES.CAUGHT || game.state === STATES.ESCAPED) {
      game.buttons = drawEnd(ctx, game.state, {
        score: game.score,
        distance: game.distance,
        corn: game.corn,
        nearMiss: game.nearMiss,
      }, game.best, mousePos());
    }
  }

  // --- screenshot mode: ?shot=title|play|kitchen|caught|escaped -----------
  // Deterministic scenes for the entry's screenshots, driven by the query.
  function applyShot(shot) {
    if (!shot) return;
    if (shot === 'title') {
      game.state = STATES.TITLE;
    } else if (shot === 'play' || shot === 'kitchen') {
      startRun();
      // Fast-forward a lively mid-run scene: fixed seed, scripted obstacles.
      const stageDist = shot === 'kitchen' ? 620 : 120;
      game.distance = stageDist;
      game.stageIdx = stageIndexFor(stageDist);
      game.score = shot === 'kitchen' ? 4230 : 1180;
      game.scoreF = game.score;
      game.corn = shot === 'kitchen' ? 14 : 5;
      game.nearMiss = shot === 'kitchen' ? 6 : 2;
      game.scrollX = 1500;
      game.turkey.y = GROUND_Y - 58;
      if (shot === 'kitchen') {
        game.obstacles = [
          makeObstacle('oven', 560, 2),
          makeObstacle('knife', 760, 2),
          makeObstacle('hay', 900, 2),
        ];
        game.pickups = [makePickup('corn', 640, GROUND_Y - 130), makePickup('corn', 674, GROUND_Y - 156), makePickup('feather', 850, GROUND_Y - 190)];
        game.farmer.gap = 150;
      } else {
        game.obstacles = [
          makeObstacle('hay', 520, 0),
          makeObstacle('fence', 700, 0),
          makeObstacle('pumpkin', 860, 0),
        ];
        game.pickups = [makePickup('corn', 600, GROUND_Y - 130), makePickup('corn', 634, GROUND_Y - 156)];
        game.farmer.gap = 110; // close enough to see him pounding along
      }
      // Freeze the action for a clean shot: keep rendering, stop the clock.
      game.frozen = true;
    } else if (shot === 'caught' || shot === 'escaped') {
      startRun();
      game.score = shot === 'caught' ? 2870 : 12540;
      game.scoreF = game.score;
      game.distance = shot === 'caught' ? 412 : 1000;
      game.corn = shot === 'caught' ? 9 : 31;
      game.nearMiss = shot === 'caught' ? 4 : 11;
      game.hearts = shot === 'caught' ? 0 : 2;
      game.farmer.gap = shot === 'caught' ? 0 : 210;
      game.frozen = true;
      endRun(shot === 'caught' ? STATES.CAUGHT : STATES.ESCAPED);
    }
  }

  function frame(nowMs, lastMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
    if (!game.frozen) update(dt);
    render();
    return nowMs;
  }

  return {
    game,
    applyShot,
    frame,
    startRun,
    STATES,
  };
}
