# Twinlight Harbor — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/danipersonallll/ramdan-twinlight-harbor/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/danipersonallll/ramdan-twinlight-harbor/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Built for [make.fun](https://make.fun).

Every picture has a twin, and the twin is lying. Four scenes painted
entirely in code on a canvas — a harbor at dawn, a night market, an alpine
cabin, a coral reef — each shown side by side with its near-identical twin.
Seven differences hide in every pair: a sail changes colour, a lighthouse
lamp goes dark, a cat slips away, a treasure chest opens.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder with
`node serve.ts`). No network, no build step.

- **Spot** — click a difference in *either* picture. Found differences get
  a gold ring and a check badge on both copies; the counter at the top
  always shows how many remain.
- **Hearts** — a wrong click costs one of three hearts. Lose them all and
  the missed differences are revealed in teal before you retry.
- **Hints** — `H` (or the Hint button) pulses a dashed ring around one
  unfound difference, for −40 points. Three per scene.
- **Magnifier** — hold `M` or the right mouse button for a 2.1× loupe that
  repaints the scene zoomed under your cursor.
- **Keyboard** — arrow keys move a crosshair (Tab switches picture),
  Enter picks, `R` restarts, `S` toggles sound, `1`–`4` on the title
  screen jump straight to a scene.
- **Scoring** — 100 points per find, +25 for each link in a streak, a time
  bonus against the 2:30 par, and +50 per heart kept.

## Structure

- `game/index.html` — thin page shell
- `game/src/main.js` — game loop, input, HUD, markers, magnifier, overlays
- `game/src/scenes.js` — the four procedural scene painters and their
  seven differences each (the right-hand copy applies the variants)
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files
- `game/src/shots.js` — deterministic screenshot states (`?shot=cover` etc.)
- `main.ts` — hands the game and screenshots to the grader with a dossier
- `screenshots/` — real renders of the game's own code

Original art, names and sounds; MIT licensed.
