[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Abkhas/fishing-fb9-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Abkhas/fishing-fb9-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

# REEFCAST

*Working title. The concept and the name are not final.*

![license](https://img.shields.io/badge/license-MIT-43d8c9)
![node](https://img.shields.io/badge/node-22%2B-1f6f5f)
![deps](https://img.shields.io/badge/runtime%20deps-none-0a3a44)
![data](https://img.shields.io/badge/data-72%20species%20%C2%B7%2014%20apex%20%C2%B7%208%20spots%20%C2%B7%2036%20orders-ffc857)
![screenshots](https://img.shields.io/badge/screenshots-4%20slots-ff5d6c)

## About

A bright reef fishing game in the browser. You cast from the boat, fight what takes
the bait, and then choose what to do with it: **sell**, **hold** or **release**. The
reef has 8 spots and 72 species (14 of them apex), 40 gear items and 28 baits, and
the market board posts 36 orders. Every cent that moves is one entry in a ledger of
whole cents, and the book always closes exactly.

The game draws its own reef and its own fish on one canvas, with a small DOM layer
for the HUD and the market, journal and victory screens. No images in the game
itself, no network requests, no build step.

## What is in the repo

| Path | What it is |
| --- | --- |
| `game/index.html` | The entry page |
| `game/src/main.js` | Boot, screens, the cast, and the loop |
| `game/src/data/` | The six tables: species, spots, gear, baits, orders, and their checks |
| `game/src/economy/` | The exact-cents ledger and the market (pricing, fork, orders) |
| `game/src/systems/` | Battle, cast, journal |
| `game/src/scene/` | The drawn reef, fish and rod |
| `game/src/ui/` | HUD and the title, battle, market, journal and victory screens |
| `screenshots/` | The four screenshot slots |
| `main.ts` | Hand-in: copies `game/` and `screenshots/`, writes `dossier.json` |

## Run it

Node 22 or newer, no install:

```sh
node serve.ts              # serves game/ at http://localhost:8080
```

Hold **Space** or the mouse to reel, let go to let the line breathe. **Enter** casts,
**B/M/J/V** show the battle, market, journal and victory screens, **Esc** returns to the boat.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` into the output directory and writes
`dossier.json` there. It exits non-zero and prints every refusal when a gate limit
is broken.

## Screenshots

Four slots, all 1280x720 JPEG: `1-live-battle.jpg` (cover), `2-market.jpg`,
`3-journal.jpg`, `4-victory.jpg`. They are rendered from the running game with
headless Chrome:

```sh
node tools/shots.mjs http://127.0.0.1:8080
```

## Checks

```sh
node tools/smoke.mjs       # 200 seeded casts: fight, catch, record, sell, ledger closes
```

The data tables check themselves at boot (`validateData`): 72 species, 14 apex,
8 spots, 40 gear, 28 baits, 36 orders, with every spot and bait tag cross-referenced.

## Credits

Built from the Best Fishing Game starter kit. The reef, the species, the economy
and the screens are original to this entry; no other entry's files or names are used.

## License

MIT. See [LICENSE](LICENSE).
