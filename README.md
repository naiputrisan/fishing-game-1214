# Lantern Pier — Dusk Fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/naiputrisan/fishing-game-1214/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/naiputrisan/fishing-game-1214/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete fishing game at dusk on a lantern-lit pier. Charge a cast —
farther casts reach deeper, rarer fish — watch the bobber, hook on the
plunge, then reel against a fighting fish: hold to reel, ease off when
the tension needle hits the red or the line snaps. Every catch is
counted, logged with its weight and star rating, and sold at the
night-market stall; spend the coins on a better rod, silk line, and
glow bait before the sunset clock runs out. Seven species cruise the
water, from Glass Minnows in the shallows to The Old Lantern, the
legend in the deep.

## Play

Serve `game/` with any static server and open it in desktop Chrome:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

- **Hold / release SPACE or mouse** — charge and cast (gold zone is sweetest)
- **SPACE when the bobber plunges** — hook
- **Hold SPACE** — reel; ease off in the red tension zone
- **A / D** — shift the rod tip · **1–3 or click** — buy stall upgrades
- **M** mute · **R** end the day

All art is drawn in canvas and every sound (lapping water, cast whoosh,
reel clicks, catch chime) is synthesized live with WebAudio — no assets,
no network requests.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library. MIT licensed.
