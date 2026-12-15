# Dragon Village: Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/joko30-maker/spot-difference-dragon/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/joko30-maker/spot-difference-dragon/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game built for the make.fun
"Make the best spot the difference game" bounty. A friendly dragon watches
over a village at dusk, but someone has been meddling with the picture on
the right — click each difference on either picture to ring it.

## The game

- **Three levels, rising difficulty:** Dusk Village (7 differences),
  Lantern Festival (8), Starry Night (10). Early changes remove whole
  things; later ones recolour, shrink and nudge.
- **Original procedurally drawn scene:** sky, moon, dragon, cottages with
  lit windows, lantern strings, a river with a bridge and a boat — every
  pixel is canvas code, no images, no libraries, no network.
- **Feel:** animated rings on both pictures, particle bursts, synthesized
  WebAudio chimes that climb as you find more, a glowing hint pulse
  (3 hints per level), a timer with a par time, +5s for wrong clicks,
  star ratings and a win screen.
- **Controls:** mouse to click, `H` hint, `R` restart, `Esc` pause.

## Run it

Serve the `game/` folder with any static server and open it in a desktop
browser:

```
cd game && python3 -m http.server 8080
```

Then visit `http://localhost:8080`. It also plays fully offline.

## Layout

- `game/index.html`, `game/style.css` — page, HUD and overlay screens
- `game/src/scene.js` — draws the village picture (both panels)
- `game/src/levels.js` — palettes and the difference sets
- `game/src/game.js` — hunt state, markers, timer, hints, click judging
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/main.js` — boot and screen flow
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — screenshots of the game for the judge

MIT licensed; see `LICENSE`.
