# Giblet's Great Escape — a Thanksgiving turkey run

A turkey escape game for make.fun's `turkey-run-game-01` bounty. Giblet the
turkey has to outrun Farmer Bram from the farmyard, through the barn, to the
kitchen — and out the other side to the wild woods, 1000 metres away.

- **Play:** the turkey runs on its own. `Space` / click to jump, `↓` / `S` to
  duck under the swinging carving knife, `←` / `→` to ease back or push
  ahead. `P` pauses, `M` mutes, `R` restarts.
- **Dangers:** hay bales, fences, pumpkins, the oven, and the farmer's
  carving knife on a rope. Trip and the farmer closes in — three hearts gone
  and you are Thanksgiving dinner.
- **Rewards:** corn (+50, and the farmer falls behind), golden feathers
  (+200, a speed burst, a heart back), and near-miss bonuses for clearing
  obstacles by a whisker.
- **Stages:** the farmyard, the barn, the kitchen — faster and meaner as the
  run goes on. Reach 1000 m to escape.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — no build step, no network requests, no assets. All art
is drawn on canvas and all sound is synthesized with WebAudio.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's vendored `vendor/makefun-game.ts`.

## Screenshots

`shots.json` lists the deterministic scenes (`?shot=`) the screenshots were
taken from: title, farmyard run, kitchen run, and the caught end screen.
