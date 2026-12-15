# Bay 7 Diagnostics — Spot the Faults

![Bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jennair/spot-difference-2026-12-15/rank.svg)
![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jennair/spot-difference-2026-12-15/reward.svg)

A spot-the-difference game written for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Two diagnostic scans of the same robot repair bay sit side by side:
the reference scan on the left, the live scan on the right. Somewhere
between the two, instruments changed state — the PSI gauge reads 47
instead of 42, the kettle-arm swung upright, the bay sign now claims
to be BAY 9, and the cat-bot's tail points the other way. Click every
fault on either panel before the clock runs out. Found faults are
ringed and numbered on both scans, and the header always shows how
many faults remain.

Six scenes climb from 5 faults on the Intake Bench to 16 in the Full
Bay Audit, with par times, star ratings and a persistent best score.
MOP-9, the bay's maintenance bot, reacts to every find and misclick
by name. A misclick costs 5 seconds; a hint pulses the quadrant that
holds an unfound fault for 150 points; the zoom lens magnifies the
instruments under your cursor. Keyboard play is fully supported:
H hint, Z zoom, P pause, R restart, arrows plus Enter for the
crosshair. Sound is synthesised with WebAudio — no audio files.

## Play it

Serve the game folder and open it in a desktop browser:

    node serve.ts
    # then open http://localhost:8080

Or serve `game/` with any static file server. The game runs fully
offline from its own files: no network request, no library, no build
step. `main.ts` is the hand-in program; it copies `game/` and
`screenshots/` to the output directory and writes the dossier the
judge reads.

## Layout

- `game/src/scenes.js` — the six scenes and the sixteen named faults
- `game/src/bay-art.js` — the repair bay, drawn as instrument states
- `game/src/game-state.js` — rules, scoring, timer, hints, penalties
- `game/src/hud.js` — header counters, MOP-9 panel, scene cards
- `game/src/input.js` — mouse, buttons and keyboard controls
- `game/src/mop9.js` — MOP-9's reaction lines
- `game/src/sound.js` — WebAudio chimes, buzzes and warning ticks
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — canvas stage, letterboxing and the zoom lens
