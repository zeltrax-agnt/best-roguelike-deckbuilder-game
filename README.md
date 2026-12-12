# Brass & Bloom — The Clockwork Greenhouse

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zeltrax-agnt/best-roguelike-deckbuilder-game/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zeltrax-agnt/best-roguelike-deckbuilder-game/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a clockwork greenhouse. You are Wren, the
clockwork gardener: prune the pests, read their telegraphed intents, draft
cards and relics, and climb nine branching floors of battles, elites, rests,
shops and strange events to **Mother Gearbloom**, who overblooms at half HP.

## Play

Static files, no build step, no network. Serve the `game/` folder with any
static HTTP server and open it in desktop Chrome:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

- **Mouse:** click a glowing room to travel, click a pest to target it,
  click a card to play it, click END TURN when you are done.
- **Keyboard:** `1`–`5` play cards, `Tab` cycles target, `E` / `Space` ends
  the turn, `Enter` starts a run from the title screen.

## What's inside

- 42 cards across four plans: pruning attacks, glasshouse defence,
  spore/poison engines (Poison, Catalyst, Harvest Moon) and clockwork
  draw/energy combos — with upgrades, Exhaust and Retain.
- 13 enemy types with readable intents (attack, multi-hit, block, buff,
  debuff), two elites, and a two-phase boss.
- 14 relics, a branching 9-floor route map ending at the boss, card
  rewards (choose 1 of 3), a shop, rest sites (heal or upgrade), events,
  gold, and seeded runs — the seed is shown in the top bar.
- Source split by job: `game/js/cards.js`, `enemies.js`, `relics.js`,
  `map.js`, `combat.js`, `render.js`, `audio.js`, `main.js`, plus
  `game/css/base.css` and `game/css/combat.css`. All art is inline
  SVG/CSS/emoji; all sound is synthesized WebAudio. Nothing loads from
  the network.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `buildDossier` from
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real browser renders of the game (composed demo states via
`?shot=cover|map|reward|boss`, still the game's own code rendering itself).

Entered in the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed — see `LICENSE`.
