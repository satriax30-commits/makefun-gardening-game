# Emberbrook Allotments — 12 beds, 8 heirloom crops, 4 seasons, 28 days, 5 market regulars

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/satriax30-commits/makefun-gardening-game/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/satriax30-commits/makefun-gardening-game/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

**Emberbrook Allotments** is an original gardening game that runs offline in a desktop browser from static files. You run a 12-bed allotment through a 28-day year — 4 seasons of 7 days — planting 8 heirloom crops on different harvest schedules, watering soil that stays wet between days, and selling the harvest to 5 named market regulars.

## The garden

- **12 beds** — Bed A Sunny Row, Bed B Shady Row, Bed C Back Row, 4 plots each.
- **8 heirloom crops** — Ember Radish (2 days), Lace Lettuce (2), Gold Carrot (3), Sunny Sunflower (3), Ruby Tomato (4), Moon Pumpkin (5), Sweet Corn (6), Honey Melon (7). Each crop is drawn recognisably at all 5 growth stages, from sprout to ripe.
- **4 seasons** — Spring, Summer, Autumn, Winter. In-season crops grow 1 day faster; Winter adds a day. The on-screen calendar shows the 7-day week, today, and the season's star crops.
- **Water & soil carry between days** — a watered plot holds 2 days of water; a crop only grows on a night its soil ends wet. Dry plots stall and go thirsty.
- **Seed Shed & Harvest Crate** — buy seed packets with coins, harvest ripe crops into the crate, sell the crate at market prices.
- **Market orders** — 5 regulars (Mabel Bramble the baker, Old Tom Wicker the soup maker, Pip Larkspur the flower seller, Nell Honeywell the jam maker, Gus Thistledown the market cook) post live orders that pay a bonus on top of market price.
- **End Day** — night falls, crops grow on wet soil, soil dries, and a summary sheet reports what grew, what stalled, and what is ripe.

## How to play

1. Click a seed row in the Seed Shed to pick it up (click again to buy another packet).
2. Click a plot with the **trowel** (key `1`) to plant.
3. Click a plot with the **watering can** (key `2`) to water it — the can follows your mouse.
4. Click a ripe plot with the **basket** (key `3`) to harvest into the crate.
5. Click **Sell crate** or fill a market order for coins, then click **End Day** (`E`) to grow the garden overnight.
6. Goal: earn as many coins as you can across the 28-day year. Winter is coming — plant for the season.

## Controls

- **Mouse** — click tools, seed rows, plots, orders, Sell crate, End Day.
- **Keyboard** — `1` trowel · `2` watering can · `3` basket · `E` end day · `B` buy selected seed · `M` mute.
- **Sound** — all sounds are WebAudio synth in code; no audio files. `M` toggles mute.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome — no network request, no build step:

```
node serve.ts
```

then open http://localhost:8080. Screenshot scenes are scripted states of the real game: `?shot=cover`, `?shot=plant`, `?shot=water`, `?shot=harvest`.

## Structure

All art is drawn in code and all sound is synthesised — there are no image, audio, or font files. The source is split by job:

- `game/src/config.js` — tuning, palette, the 8 crops, the 5 regulars
- `game/src/random.js` — seeded PRNG (deterministic; no wall clock, no unseeded random)
- `game/src/crops.js` — crop schedules, season bonuses, growth stages
- `game/src/seasons.js` — the 28-day calendar
- `game/src/soil.js` — plots, moisture, overnight growth
- `game/src/inventory.js` — coins, seeds, harvest crate, market orders
- `game/src/state.js` — game state and every action (plant, water, harvest, sell, end day)
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/render.js` — canvas drawing: beds, plants, watering can, panels, calendar
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — scripted screenshot scenes
- `game/src/main.js` — bootstrap and render loop

## License

MIT — see `LICENSE`.
