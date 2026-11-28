// main.ts — hands this entry in. Giblet's Great Escape is plain static
// files under game/ plus 3-4 screenshots; this program copies both into the
// output directory and writes dossier.json with the kit's vendored library,
// so the judge reads exactly the game that was built. Node 22, standard
// library only, no network, no secrets.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

// Refuse to hand in a game that is not there, rather than writing an
// empty output the gate would fail.
if (!existsSync(join(gameDir, 'index.html'))) {
  throw new Error('game/index.html is missing; nothing to hand in');
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });

const outShots = join(out, 'screenshots');
mkdirSync(outShots, { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, outShots, { recursive: true });
}

// The caps mirror the gate's own limits, so a hand-in this program accepts
// is one the scorer accepts: at most 4 screenshots of 256 KiB each, at
// most 993 files and 48 MiB under game/, paths under 1000 bytes, and the
// dossier text capped at 160 KiB.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// A short human-readable summary on stdout, so a local run shows what was
// handed in without opening the dossier.
const shots = existsSync(outShots)
  ? readdirSync(outShots).filter((f) => !f.startsWith('.')).sort()
  : [];
let gameBytes = 0;
for (const f of shots) gameBytes += statSync(join(outShots, f)).size;
const indexBytes = statSync(join(out, 'game', 'index.html')).size;
console.log(`handed in: game/index.html (${indexBytes} bytes), ${shots.length} screenshot(s) (${gameBytes} bytes), dossier.json (${Buffer.byteLength(dossier)} bytes)`);
