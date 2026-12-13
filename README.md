# MOONSOUP — Night-Market Deckbuilder

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zeltrax-agnt/best-roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zeltrax-agnt/best-roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

You are a witch-chef running a midnight soup stall. Climb a lantern-lit
market street of branching stalls — fights, elites, shops, rest stops,
events and treasure across three acts — drafting a deck as you go, until
you serve the Moon herself. She is a **two-phase boss**: the Hungry Moon
becomes the FULL Moon at half health, with harder intents.

## The hook: Flavour Chains + damage forecast

- **3 playable chefs** (Miso the Witch-Chef, Rin the Chili Rogue, Grandma
  Plum), each with a passive and a different 10-card starting deck.
- **44 cards** across five flavours (Spicy, Sour, Sweet, Umami, Fresh),
  **12 relics**, upgrades, and a 1-of-3 reward draft after every fight.
- **Flavour Chain:** play cards of the same flavour back-to-back to build a
  chain — every link adds damage to your attacks. Break the flavour, break
  the chain.
- **Damage forecast:** hover or select an attack and every spirit shows
  exactly how much it will take, chain bonus and Tender included.
- **Readable intents:** every enemy telegraphs its next move — attack,
  block, spice up, steal a Ladle, summon, or tenderize you.
- Energy is **Ladles**; statuses are **Simmer** (burns each turn),
  **Tender** (+50% damage taken) and **Weak**. Draw, discard and exhaust
  piles, block, gold, a shop, rest upgrades, events, win/lose screens,
  restart, and a visible run seed.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and
visit http://localhost:8080). No network, no build step, no assets — all
art is drawn SVG and all sound is synthesized WebAudio.

- Click a chef, then click glowing stalls on the map to climb.
- Click a card to play it; click a spirit to target it. Hovering a card
  shows the damage forecast.
- Keys **1–9** play cards, **E** or **Space** ends the turn.
- Chain matching flavours, watch the intents, and save your Ladles for
  the turn the Moon swings big.

## Layout

- `game/index.html` — page and all styling
- `game/src/cards.js` — 44 cards, 3 heroes, 12 relics, enemy roster
- `game/src/combat.js` — chain, forecast, intents, two-phase boss rules
- `game/src/state.js` — run state and the branching 3-act map
- `game/src/rooms.js` — shop, rest, events, treasure
- `game/src/render.js` — every screen as DOM
- `game/src/art.js` — all drawn SVG art and scenery
- `game/src/audio.js` — WebAudio synth effects
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|map|heroes|boss`)
- `game/src/main.js` — boot, mouse and keyboard input
- `main.ts` — hands `game/` + `screenshots/` in and writes `dossier.json`
