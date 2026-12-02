# SUNLOOM GARDEN

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/to-rubot/sunloom-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/to-rubot/sunloom-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Plant it. Water it. Watch the season pay you back.** SUNLOOM GARDEN
is an original gardening game for the desktop browser, built for
make.fun's **best-gardening-game-20261201-2200** ("Make the best
gardening game"). You tend 24 beds through spring, summer and autumn —
21 days on the season calendar at the top of the screen — and the goal
is simple: earn **600 coins** before autumn ends. The gardener stands
beside the bed you pick, holding the tool in your hand: seed pouch,
watering can, harvest basket or hoe. It is plain JavaScript and
canvas — no build step, no dependencies, no network: serve `game/`
with any static file server and play offline.

## The loop, and the depth under it

- **Plant → water → sleep → grow → harvest.** Crops grow overnight,
  and only in soil that drank enough. Nothing is watered "for today":
  moisture is a number on every bed that **carries between days**, so
  a bed soaked on Monday is still damp on Tuesday, a sunny day dries
  the soil faster, and a rainy night waters the whole garden for free.
- **Five crops, five schedules.** Swift Radish pays in 2 days, Star
  Strawberry in 3, Sunloom Tomato in 3 — and picks *twice*, regrowing
  after the first harvest — Golden Corn in 4, and the Moon Pumpkin is
  a 5-day slow fortune. Quick coin now, or the big payoff the season
  may not leave time for: that is the choice every morning.
- **Seasons reward different planting.** Each crop grows at full
  speed only in its own seasons; out of season it grows only on a
  well-watered night. And each season's market has a favourite that
  sells for **×1.5** — radishes in spring, tomatoes and corn in
  summer, strawberries and pumpkins in autumn.
- **A day ends cleanly.** Every action costs one of 16 suns of
  energy. When they run out — or whenever you choose — Sleep ends the
  day: crops drink and grow, weeds creep into two beds, tomorrow's
  weather arrives, and a one-line report tells you what grew and what
  went thirsty.
- **Weeds pause growth** until the hoe clears them, and a thirsty
  crop (marked `dry!`) simply waits — no sudden deaths, every problem
  on the beds is readable at a glance: seed dots, sprouts, leafy
  bushes and ripe fruit are drawn differently for every crop.

The season calendar is always on screen — 21 dots across spring,
summer and autumn, today ringed — beside your coins, your energy,
the weather, the seed inventory with shop prices, and the harvest
basket that fills as the season pays out. At autumn's end the garden
is rated, from D up to **S · Sunloom Master** at 900 coins.

## Controls

| Action | Input |
|---|---|
| Move the bed selection | WASD / arrow keys, or hover with the mouse |
| Use the current tool | Click a bed, or Space / Enter |
| Pick a tool (Seeds / Water can / Harvest / Hoe) | Keys 1–4, or click the tool bar |
| Choose a seed | Q / E, or click a row in the seed panel |
| Buy a seed | Click BUY in the seed panel |
| End the day | N, or click Sleep |
| Pause | P |

## Run it

```sh
node serve.ts
```

then open http://localhost:8080 in a desktop browser (keyboard +
mouse). Node 22 or newer runs `serve.ts` directly; any other static
file server pointed at `game/` works just as well.

## Layout

- `main.ts` — the Node 22 entry point the grader runs: copies `game/`
  and `screenshots/` to the output directory and writes `dossier.json`
  with the vendored make.fun library.
- `game/index.html` — the page and the canvas.
- `game/src/config.js` — every tuning number: the beds, the seasons,
  moisture, energy, the goal and the palette.
- `game/src/crops.js` — the five crops (schedules, prices, seasons,
  market demand) and the four tools.
- `game/src/garden.js` — the rules: bed state, what each tool does,
  and the overnight simulation — drinking, growing, weeds, weather.
- `game/src/input.js` — held keys, one-shot presses and the pointer
  in logical coordinates; the only file that touches events.
- `game/src/audio.js` — synthesized WebAudio effects (a splash for
  the can, a chime for the harvest); no audio files.
- `game/src/render.js` — the beds and crops at every growth stage,
  the gardener with her tool, the season calendar, the seed and
  harvest inventories, the shop and the tool bar.
- `game/src/shots.js` — the staged screenshot scenes (`?shot=…`)
  that produced the images in `screenshots/`: a spring morning with
  the can in hand, a summer harvest, the title, and the season's end.
- `game/src/main.js` — the loop: routes clicks and keys to the
  garden, walks the gardener to the selected bed, ends the day.

MIT licensed — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ct23hw4p&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
