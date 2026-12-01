[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/adhiejoey/makefun-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/adhiejoey/makefun-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Nenek's Garden — Restore Grandma's Garden for the Harvest Festival

**6 crops · 4 seasons · 12 beds · bees · weather · soil moisture · market · 28 days.**
Mira inherits her grandmother Sari's neglected garden and has one year — 28 days across
spring, summer, autumn and winter — to bring it back to life before the Harvest Festival
judges her table. Plant, water, harvest, sell, and save each season's ★ star crop: it pays
**double** at the festival.

## The game

- **Crops with different schedules:** Tomato (3 days, 12c), Carrot (2 days, 8c),
  Pumpkin (5 days, 25c), Strawberry (4 days, 18c), Sunflower (3 days, 10c),
  Corn (4 days, 15c) — each with its own favourite season and drawing.
- **Water + soil that carry between days:** every bed holds moisture; crops grow only
  in damp soil, rain waters for free, and a bed left dry for 2 days withers.
- **A real plant-now vs season-reward choice:** plant the fast crop today, or the
  season's ★ star crop for double festival points?
- **Bees:** sunflowers and strawberries in flower draw pollinators that speed nearby growth.
- **Weather:** sunny, rain, cloudy and windy days, rolled deterministically per day.
- **Market:** sell the harvest basket for coins, buy seeds for the next season.
- **A full year, end to end:** title → how-to → briefing → 28 days of play → day-end
  summaries → the Harvest Festival ending (win at 350+ festival points) or the
  withered-garden loss if 6 beds dry out at once.
- **The WOW:** the whole garden visibly changes palette and light with the seasons —
  pink spring, gold summer, orange autumn rain, pale winter — plus a time-lapse bloom
  as flowers open across the year. The season change is unmistakable in every screenshot.
- **Sound:** Web Audio synth effects only (plant, water, harvest, coins, festival
  jingle) — no audio files. M to mute.

## Run it

Serve `game/` over any static server and open `index.html` in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Mouse: click a seed, then a plot to plant; click a plot to water or harvest.
Keys: `1–6` pick a seed, `Q/W/E` switch tool, arrows move Mira, `Enter` plants/waters,
`N` ends the day, `B` buys a seed, `P` pauses, `M` mutes.

Screenshots are staged deterministically with `?shot=cover|play|seasons|festival`.

## Files

- `game/index.html` + `game/src/*.js` — one system per module: `config` (all tuning),
  `crops` (6 crops + growth/festival rules), `garden` (beds, moisture, withering),
  `seasons` (calendar + weather), `bees` (pollinators), `market` (coins, seeds, sales),
  `input`, `audio` (Web Audio synth), `screens` (title → festival flow), `hud`
  (panels + calendar + toolbar), `render` (the garden scene), `shots` (screenshot staging),
  `main` (composition + fixed-step loop).
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes `dossier.json`.
- `screenshots/` — 4 real renders of the game's own code: cover, play, seasons, festival.
- `LICENSE` — MIT.

Built for the make.fun bounty
[Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200).
