// config.js — every tuning number for Giblet's Great Escape lives here,
// so the feel of the run can be changed without touching the logic.

export const VIEW = { width: 960, height: 540 };

export const GROUND_Y = 452; // y of the ground line the turkey runs on

export const TURKEY = {
  x: 210, // the turkey's home spot on screen; the world scrolls past it
  minX: 120,
  maxX: 420,
  width: 64,
  height: 58,
  duckHeight: 38,
  jumpVelocity: -820,
  gravity: 2200,
  runSpeed: 300, // base scroll speed in px/s
  maxSpeed: 560,
  accel: 90, // px/s gained per second of clean running
};

export const FARMER = {
  // The farmer trails behind the turkey. `gap` is how far back he is, in
  // pixels off the left edge's shoulder; when it reaches 0 he grabs the bird.
  startGap: 190,
  maxGap: 260,
  catchGap: 0,
  stumbleCost: 70, // gap lost when the turkey trips on an obstacle
  recoverRate: 9, // gap regained per second of clean running
  cornBonus: 14, // gap regained per corn cob eaten
};

export const PLAYER = {
  hearts: 3,
  escapeDistance: 1000, // metres to the wild woods: reach it and you escape
  cornScore: 50,
  featherScore: 200,
  nearMissScore: 25,
  metreScore: 10, // points per metre run
};

// Distance (in metres) where each stage of the escape begins, and what it
// looks and plays like. The run goes farmyard -> barn -> kitchen.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    start: 0,
    skyTop: '#f7b733', skyBottom: '#fceabb',
    ground: '#8a5a2b', groundTop: '#a9743f',
    speed: 300, spawnGap: [420, 640], kinds: ['hay', 'fence', 'pumpkin'],
    knifeChance: 0.0,
  },
  {
    name: 'THE BARN',
    start: 250,
    skyTop: '#e07b39', skyBottom: '#f9d976',
    ground: '#6e4423', groundTop: '#8a5a2b',
    speed: 360, spawnGap: [380, 560], kinds: ['hay', 'fence', 'pumpkin', 'knife'],
    knifeChance: 0.22,
  },
  {
    name: 'THE KITCHEN',
    start: 550,
    skyTop: '#c94b4b', skyBottom: '#f2a65a',
    ground: '#4e3421', groundTop: '#6b4a2f',
    speed: 430, spawnGap: [340, 500], kinds: ['hay', 'fence', 'oven', 'knife'],
    knifeChance: 0.34,
  },
];

export const SPAWN = {
  cornChance: 0.55, // chance an obstacle gap also carries a corn cob
  featherEvery: 260, // metres between golden feathers, roughly
  minGapPx: 300,
};

export const KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  duck: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  pause: ['KeyP', 'Escape'],
  restart: ['KeyR', 'Enter'],
  mute: ['KeyM'],
};
