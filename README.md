# The Lighthouse Keeper

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/gshop0164-commits/s7d-pclick-c/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/gshop0164-commits/s7d-pclick-c/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure about Tomas, the keeper of a lighthouse in the middle
of a storm. A ship is foundering out on the waves, and the lamp is dark: its lens
is fogged grey and its wick is cold. Tomas has two things in his pocket — a lens
cloth and a box of matches — and one night to save the ship.

The whole scene is painted on canvas at run time: a storm-purple sky, foaming sea,
a red-and-white striped tower, and Tomas himself, coat fluttering in the wind. The
sounds are synthesised with WebAudio — the low rumble of the storm, a click for
every choice, a bell when the lamp finally burns. Nothing is loaded over the
network: no images, no fonts, no audio files.

## How to play

1. **Wipe the lens.** Pick up the **Lens Cloth** from the inventory strip, then
   click the **Lamp Room** at the top of the tower. The fog clears and the glass
   gleams.
2. **Light the wick.** Pick up the **Matches**, then click the **Lamp Room** again.
   The lamp catches, the beam sweeps the sea, and the ship turns away from the
   rocks.
3. **Look around.** The **Logbook Desk** holds the keeper's own rule for storm
   nights ("wipe the lens first, then strike the match"), and the **Supply Chest**
   holds the spares. Tomas remembers what you have read and opened, and his lines
   change.

Strike the match before the lens is clean and the flame is swallowed by the fog —
the story, not trial and error, tells you the order.

## Controls

- **Mouse:** click a hotspot to look at it; click an inventory object, then a
  hotspot, to use the object there.
- **Keyboard:** `1` / `2` / `3` select the Lamp Room, Logbook Desk or Supply
  Chest; `Tab` cycles through them; `Enter` uses the held object (or looks).
- **Play again:** click the button on the win screen, or press `Enter`.

## Running it

Serve `game/` with any static server — `node serve.ts` serves it on
http://localhost:8080 — and open it in a desktop browser. Deterministic scenes
for screenshots: `?shot=start|play|end&seed=1`.
