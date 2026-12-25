# NUSARA — Spice Route

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/dukun22/open-world-dukun22/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/dukun22/open-world-dukun22/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

A tropical archipelago open world for the desktop browser. You are a young
spice courier with a woven basket backpack: walk five hand-shaped islands —
harbor town with stilt houses and market stalls, emerald rice terraces with a
waterfall, a smoking volcano with a split stone gate, lighthouse point, and
the mangrove spice grove — then board your striped-sail wooden boat at any
dock and cross the open sea between them.

**5 islands · 9 landmarks · 6-delivery quest chain with golden route +
beacon · walk and sail (E to board/dock) · sea-chart map (M) + minimap +
compass · wandering villagers, birds, cloud shadows, day warmth · night
Spice Festival finale with lanterns and fireworks · generated WebAudio sea
ambience and chimes. No network, no assets, static files only.**

![Harbor town, courier and sailboat under the volcano](screenshots/1-cover.png)
![Sea chart with islands, landmarks and the golden delivery route](screenshots/2-map.png)
![Sailing the strait toward the lighthouse](screenshots/3-sail.png)
![The Spice Festival at night](screenshots/4-festival.png)

## Play

Serve the folder and open the game in desktop Chrome:

```
node serve.ts
```

then open the printed local address. WASD/arrows move, Shift hurries,
E boards/docks/picks up/delivers, M opens the sea chart, H shows help.

## Layout

- `game/` — the playable static game (`index.html` + ES modules in `game/src/`:
  `world.js`, `entities.js`, `quest.js`, `render.js`, `audio.js`, `main.js`)
- `screenshots/` — 4 real renders via `?shot=cover|map|sail|festival`
- `main.ts` — hands `game/` + `screenshots/` in and writes `dossier.json`

Original world, names and art, drawn entirely in canvas code. MIT licensed.
