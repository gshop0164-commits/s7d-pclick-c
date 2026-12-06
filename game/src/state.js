// The Lighthouse Keeper — the game's state and its rules. Nothing here draws or listens;
// it only holds what is true (lens clean? lamp lit? ship saved?) and decides what a use
// of an object on a hotspot does, including what Tomas says about it.
import { FIELD, HOTSPOTS, INVENTORY_SLOTS, ITEMS, RAIN_COUNT, SEA_Y, STEP, WAVE_COUNT } from './config.js';

/** A small deterministic generator (mulberry32) so a seed fixes the storm's rain and foam. */
export function createRandom(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One rain streak: where it falls, how fast, how long, how slanted the wind blows it. */
function makeRain(random) {
  const drops = [];
  for (let index = 0; index < RAIN_COUNT; index += 1) {
    drops.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      length: 14 + random() * 18,
      speed: 420 + random() * 260,
      slant: 0.22 + random() * 0.1,
      alpha: 0.12 + random() * 0.22,
    });
  }
  return drops;
}

/** One foam crest rolling across the sea, with its own phase and speed. */
function makeWaves(random) {
  const waves = [];
  for (let index = 0; index < WAVE_COUNT; index += 1) {
    waves.push({
      y: SEA_Y + 18 + random() * 150,
      phase: random() * Math.PI * 2,
      speed: 0.5 + random() * 0.9,
      amp: 5 + random() * 7,
    });
  }
  return waves;
}

/** A fresh game: Tomas on the rocks, lamp dark, lens fogged, ship out in the storm. */
export function createState(seed) {
  const random = createRandom(seed);
  return {
    seed,
    time: 0,
    // The puzzle's two steps, in story order: clean the lens, then light the wick.
    lensClean: false,
    lampLit: false,
    won: false,
    // What Tomas remembers: the log read once, the chest opened once, each with its own line.
    logRead: false,
    chestOpened: false,
    // What is selected right now: a hotspot (by id) and an inventory object (by id).
    selectedHotspot: 'lamp',
    selectedItem: null,
    // The dialogue bar's current line, and who says it.
    speaker: 'Tomas',
    line: 'The storm is getting worse. I must light the lamp before the ship hits the rocks.',
    // Ambient life: the rain, the foam, the beam's sweep, Tomas's coat in the wind.
    rain: makeRain(random),
    waves: makeWaves(random),
    beamAngle: -0.5,
    hoverHotspot: null,
    hoverItem: null,
  };
}

/** Advance the storm: rain falls, waves roll, the lit beam sweeps the sea. */
export function advanceState(state, dt) {
  state.time += dt;
  for (const drop of state.rain) {
    drop.y += drop.speed * dt;
    drop.x += drop.speed * drop.slant * dt;
    if (drop.y > FIELD.height) {
      drop.y = -drop.length;
      drop.x = (drop.x + 97) % FIELD.width;
    }
  }
  for (const wave of state.waves) wave.phase += wave.speed * dt;
  if (state.lampLit) state.beamAngle = Math.PI / 2 + 1.05 * Math.sin(state.time * 0.45);
}

/** Say a line in the dialogue bar. */
export function say(state, speaker, line) {
  state.speaker = speaker;
  state.line = line;
}

/** The hotspot whose circle holds the point, or null. */
export function hotspotAt(x, y) {
  for (const hotspot of HOTSPOTS) {
    const dx = x - hotspot.x;
    const dy = y - hotspot.y;
    if (dx * dx + dy * dy <= hotspot.radius * hotspot.radius) return hotspot;
  }
  return null;
}

/** The inventory slot whose rect holds the point, or null. */
export function itemAt(x, y) {
  const slots = INVENTORY_SLOTS;
  for (let index = 0; index < ITEMS.length; index += 1) {
    const slot = { x: slots.x0 + index * slots.gap, y: slots.y, width: slots.width, height: slots.height };
    if (x >= slot.x && x <= slot.x + slot.width && y >= slot.y && y <= slot.y + slot.height) {
      return ITEMS[index];
    }
  }
  return null;
}

/**
 * Use the selected inventory object on a hotspot — the puzzle's heart. The lens cloth
 * cleans the lamp's fogged lens; the matches light the wick, but only once the lens is
 * clean, or the flame cannot cut through the fog. Lighting the lamp saves the ship.
 */
export function useItemOnHotspot(state, itemId, hotspotId) {
  if (hotspotId === 'lamp') {
    if (itemId === 'cloth') {
      if (state.lensClean) {
        say(state, 'Tomas', 'The lens is already clean — it gleams like polished glass.');
      } else {
        state.lensClean = true;
        say(state, 'Tomas', 'There — the fog is gone. The lens shines clean now. Time for the flame.');
      }
      return 'clean';
    }
    if (itemId === 'matches') {
      if (state.lampLit) {
        say(state, 'Tomas', 'The lamp is already burning bright.');
      } else if (!state.lensClean) {
        say(state, 'Tomas', 'Not yet — the lens is still fogged. The light would never reach the sea.');
      } else {
        state.lampLit = true;
        state.won = true;
        say(state, 'Tomas', 'It burns! The beam is sweeping the waves — the ship can see us now!');
      }
      return 'light';
    }
  }
  if (hotspotId === 'logbook') {
    state.logRead = true;
    say(
      state,
      'Logbook',
      '"Storm night. Rule one: wipe the lens clean first, then strike the match. A fogged lens swallows any flame."',
    );
    return 'read';
  }
  if (hotspotId === 'chest') {
    state.chestOpened = true;
    say(state, 'Tomas', 'Oil, spare wicks, dry matches — everything a keeper needs. The cloth is already in my pocket.');
    return 'open';
  }
  return 'none';
}

/** Look at a hotspot without an object in hand: Tomas describes it. */
export function describeHotspot(state, hotspotId) {
  if (hotspotId === 'lamp') {
    if (state.lampLit) say(state, 'Tomas', 'The lamp burns strong, sweeping the sea. The ship is turning away from the rocks!');
    else if (state.lensClean) say(state, 'Tomas', 'The lens is clean and waiting. One struck match and the night is ours.');
    else say(state, 'Tomas', 'The lamp glass is fogged grey. No light will get through until I wipe it clean.');
  } else if (hotspotId === 'logbook') {
    say(state, 'Tomas', 'My logbook, rain-spotted but readable. It holds every storm I have kept.');
  } else if (hotspotId === 'chest') {
    say(state, 'Tomas', 'The supply chest. Heavy lid, dry inside — the storm never got in.');
  }
}

/** Cycle the hotspot selection forward, wrapping around. */
export function nextHotspot(state) {
  const ids = HOTSPOTS.map((hotspot) => hotspot.id);
  const index = ids.indexOf(state.selectedHotspot);
  state.selectedHotspot = ids[(index + 1) % ids.length];
  describeHotspot(state, state.selectedHotspot);
}

/** The fixed-step advance used by the screenshot scenes: same rules, no input. */
export function stepState(state) {
  advanceState(state, STEP);
}
