// The Lighthouse Keeper — the screenshot scenes behind ?shot=start|play|end. Each one
// plays the real rules forward from a fresh state for a fixed number of steps, so the
// frame is what a short game really looks like and the same seed always gives the same
// frame: start shows the stormy opening with every required element, play shows the
// puzzle halfway (the lens already wiped clean), and end shows the lamp lit and the
// ship saved. No input is faked: the scenes call the same useItemOnHotspot the player
// calls, with the same objects, in the same order.
import { STEP } from './config.js';
import { advanceState, createState, say, useItemOnHotspot } from './state.js';

const START_SECONDS = 2;
const PLAY_SECONDS = 3;
const END_SECONDS = 4;

/** Run the storm forward so rain, waves and Tomas's coat settle into a lively frame. */
function settle(state, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) advanceState(state, STEP);
}

/**
 * Set the game to the named scene (start, play or end; any other name is start) and
 * return the fresh state to draw.
 */
export function stageShot(name, seed) {
  if (name === 'play') {
    const state = createState(seed);
    settle(state, PLAY_SECONDS);
    useItemOnHotspot(state, 'cloth', 'lamp');
    say(state, 'Tomas', 'There — the fog is gone. The lens shines clean now. Time for the flame.');
    return state;
  }
  if (name === 'end') {
    const state = createState(seed);
    settle(state, END_SECONDS);
    useItemOnHotspot(state, 'cloth', 'lamp');
    useItemOnHotspot(state, 'matches', 'lamp');
    // Let the storm run a breath longer once the lamp is lit, so the beam has swept
    // down toward the sea and the ship instead of sitting at its resting angle: a
    // tenth of a second catches it near the top of its sweep, aimed at the ship.
    settle(state, 0.1);
    say(state, 'Tomas', 'It burns! The beam is sweeping the waves — the ship can see us now!');
    return state;
  }
  const state = createState(seed);
  settle(state, START_SECONDS);
  return state;
}
