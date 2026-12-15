[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Abkhas/spotdiff-two-eras-20261215/rank.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Abkhas/spotdiff-two-eras-20261215/reward.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400)

# TWO ERAS, ONE STREET — 10 Streets, 7 Plants vs 9 Accusations, Stake 3x or the Anachronist Walks

The same street in **1926 sepia** and **2026 neon** — identical buildings, tram, lamps and window grids, re-skinned by a century. The time-smuggler **THE ANACHRONIST** plants **7 era-wrong objects** per street (a drone in 1926, a gramophone in 2026) among **6 decoys** that time changed honestly. Click either panel to accuse.

**One rule, learned in ten seconds:** every call costs 1 of your **9 accusations**. Stake **1x / 2x / 3x** before the call — a correct 3x pays +300 and refunds 1 accusation; a wrong 3x burns 3. Burning two decoys locks your stake at 1x. Blind clicking is strictly negative-EV.

- **10 streets**, all at dusk (amber 1926, indigo-magenta 2026), each graded S/A/B/C into Score.
- **Codex tells:** catching a plant kind records its tell (16 total) and halves hint prices — quadrant hint and exact hint are Score-priced, drawn as a dashed gold ring with its price pill.
- **The counter reads at a glance:** giant plants-remain, found pips in stake-tier colours (4/7 filled, 3 hollow), accusations left, labelled TIME and ESCAPE gauge. A catch toasts `+300 STAKE 3x — ANACHRONIST 31% ESCAPED` on the panel seam. A burned decoy is greyed, slashed and stamped `✕ DECOY −N` — never a ring; a found plant is a green numbered ring.
- **A lived-in street:** market stall, crowd with bags and a dog, pigeons, string lights, blade signs and a rooftop mast (telegraph pole in 1926, 5G mast in 2026) share identical positions in both centuries; shop labels are foreground pills that always read in full.
- **Slow play is punished:** every 75 seconds he plants another (7 → 8 → …) and the escape meter climbs. Lose 3 streets and he walks.
- Keyboard + mouse (arrows + Enter accuse, 1/2/3 stake, Q/E hints, C codex, M map, P pause), WebAudio feedback, fully offline static files, no network.

## Run

Serve `game/` with any static server and open `index.html` in desktop Chrome (ES modules need http, not file://). Seeded screenshot states: `index.html#shot=cover` (also `decoy`, `night`, `codex`).

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/game/`, `out/screenshots/` and `out/dossier.json`.

## Source layout

- `game/src/streets-data.js` — 10 streets, 16 plant kinds, 8 decoy kinds, seeded layouts
- `game/src/era-objects.js` — every plant/decoy drawn as a bold readable shape
- `game/src/street-scene.js` — one panel: same geometry, era skin, markers
- `game/src/rules-accusations.js` — the priced accusation economy
- `game/src/hud-chips-overlays.js` — giant counter, found pips, toast, two merged priced bars, one-line footer, codex/map
- `game/src/input-keys-mouse.js`, `game/src/sound-webaudio.js`, `game/src/demo-states.js`, `game/src/main.js`

MIT licensed. Original names, art and sounds; no external assets.
