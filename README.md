# The Ninth Carriage

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Samot72/best-roguelike-deckbuilder-game-20261212-1600-entry-r2/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Samot72/best-roguelike-deckbuilder-game-20261212-1600-entry-r2/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A clockwork-train roguelike deckbuilder for the [make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600):
the crew of a midnight train has mutinied, the locomotive has grown a heart,
and you — the conductor — hold the only ticket punch that still works.

## The game

- **Twelve carriages, one branching line.** A route map of fights, elites,
  sleeper berths (rest or upgrade), a trolley shop, and strange carriages,
  ending at the locomotive and **THE ENGINE HEART**.
- **Turn-based card combat.** 3 Steam a turn, a 5-card hand, draw / discard /
  exhaust piles, Guard, and enemy **intents** shown before every hit so you
  can plan. Statuses: Rust (damage over time), Exposed, Damped, Pressure,
  Poise, Barbs.
- **A deck that becomes yours.** 32 unique cards across attack / skill /
  power and common / uncommon / rare — multi-hit, area damage, Guard-scaling,
  Rust-doubling, Steam and draw engines — each upgradeable, drafted 1-of-3
  (or 4) after every carriage, prunable at the shop shredder.
- **12 relics, 5 events, 12 mutineers.** Elites drop relics; the boss
  summons coal sprites, hexes, and enrages at half health.
- **Original everything.** All art is inline SVG drawn in `game/src/art.js`,
  all sound is synthesised WebAudio, no network requests, no libraries.

## Play

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080. Mouse plus keys: `1`–`9` play a card (click an enemy
to target), `E` ends the turn, `D` views the deck. Add `?seed=12345` for a
repeatable run.

## Layout

- `game/index.html`, `game/style.css` — the 1280×720 theatre.
- `game/src/main.js` — run state, combat engine, every screen, input.
- `game/src/cards.js` — card pool, relics, events (data only).
- `game/src/enemies.js` — mutineer stats, intent patterns, encounters.
- `game/src/art.js` — every SVG drawing. `game/src/map.js` — route generator.
- `game/src/audio.js` — synthesised sound and the rail-clack loop.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` via the kit's `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (combat, map, draft, boss).

## Screenshots

![Combat in carriage five](screenshots/1-combat.jpg)
![The route map](screenshots/2-map.jpg)
![Drafting after an elite](screenshots/3-draft.jpg)
![The Engine Heart](screenshots/4-boss.jpg)
