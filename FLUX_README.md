# PROJECT: FLUX — prototype

A standalone Three.js browser prototype. It does not replace the existing PROJECT ZERO entry point.

## Run
Open `flux.html` from a local static server (recommended):
`python3 -m http.server 8000`
Then visit `http://localhost:8000/flux.html`.

Three.js is loaded from the existing `three.min.js` in this repository.

## Controls
- W / S or Up / Down: accelerate / brake
- A / D or Left / Right: steer
- Space: boost
- M: cycle magnetic surface (ground → wall → ceiling → ground)
- R: reset vehicle
- Enter: start / restart race

## Prototype scope
- Neon city circuit with ground, wall and ceiling magnetic sections
- Surface switching rotates the vehicle's local up direction and aligns it to the selected track surface
- FLUX energy, boost, lap timing, checkpoints and HUD
- Local AI-style ghost rivals for an immediate race feel

## Multiplayer note
This is a client-side prototype. The rivals are local simulated opponents, not real network players. Real online multiplayer requires an authoritative game server, matchmaking/rooms, and state synchronization; it is not provided by static GitHub Pages alone.
