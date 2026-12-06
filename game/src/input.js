// The Lighthouse Keeper — mouse and keyboard, turned into game actions. A click on a
// hotspot selects it; a click on an inventory object picks it up; a click on a hotspot
// while holding an object uses it there. Keys 1/2/3 pick a hotspot, Tab cycles, Enter
// uses the held object (or just looks). All coordinates are translated into the game's
// fixed 1280x800 field, whatever the window's size.
import { AGAIN_BUTTON, FIELD, HOTSPOTS } from './config.js';
import { describeHotspot, hotspotAt, itemAt, nextHotspot, useItemOnHotspot } from './state.js';

export const ACTION_CLICK = 1;
export const ACTION_USE = 2;

/** Where a canvas pixel sits in the game's 1280x800 field. */
function toField(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
  const offsetX = (rect.width - FIELD.width * scale) / 2;
  const offsetY = (rect.height - FIELD.height * scale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

/** True when the point is inside the win screen's Play again button. */
function onAgainButton(x, y) {
  return x >= AGAIN_BUTTON.x && x <= AGAIN_BUTTON.x + AGAIN_BUTTON.width && y >= AGAIN_BUTTON.y && y <= AGAIN_BUTTON.y + AGAIN_BUTTON.height;
}

/**
 * Wire the canvas and the keyboard to a state. `hooks` is what the game does with each
 * event: onUse (an object was used on a hotspot), onSelect (a hotspot was looked at),
 * onRestart (the player asked to play again), and onSound (a click or chime to play).
 */
export function createInput(canvas, state, hooks) {
  function clickAt(x, y) {
    if (state.won) {
      if (onAgainButton(x, y)) hooks.onRestart();
      return;
    }
    const item = itemAt(x, y);
    if (item) {
      state.selectedItem = state.selectedItem === item.id ? null : item.id;
      hooks.onSound('click');
      return;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      state.selectedHotspot = hotspot.id;
      if (state.selectedItem) {
        const result = useItemOnHotspot(state, state.selectedItem, hotspot.id);
        state.selectedItem = null;
        hooks.onUse(result);
      } else if (hotspot.id === 'logbook' || hotspot.id === 'chest') {
        // The logbook and the chest need no object: clicking them reads and opens.
        const result = useItemOnHotspot(state, null, hotspot.id);
        hooks.onUse(result);
      } else {
        describeHotspot(state, hotspot.id);
        hooks.onSound('click');
      }
      return;
    }
    // Clicking empty sea or sky clears the held object and the selection's glow.
    state.selectedItem = null;
  }

  function useSelected() {
    if (state.won) {
      hooks.onRestart();
      return;
    }
    if (state.selectedItem) {
      const result = useItemOnHotspot(state, state.selectedItem, state.selectedHotspot);
      state.selectedItem = null;
      hooks.onUse(result);
    } else if (state.selectedHotspot === 'logbook' || state.selectedHotspot === 'chest') {
      const result = useItemOnHotspot(state, null, state.selectedHotspot);
      hooks.onUse(result);
    } else {
      describeHotspot(state, state.selectedHotspot);
      hooks.onSound('click');
    }
  }

  canvas.addEventListener('click', (event) => {
    const point = toField(canvas, event.clientX, event.clientY);
    clickAt(point.x, point.y);
  });

  canvas.addEventListener('mousemove', (event) => {
    const point = toField(canvas, event.clientX, event.clientY);
    const hotspot = hotspotAt(point.x, point.y);
    state.hoverHotspot = hotspot ? hotspot.id : null;
    const item = itemAt(point.x, point.y);
    state.hoverItem = item ? item.id : null;
    state.hoverAgain = state.won && onAgainButton(point.x, point.y);
    canvas.style.cursor = hotspot || item || state.hoverAgain ? 'pointer' : 'default';
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      nextHotspot(state);
      hooks.onSound('click');
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      useSelected();
      return;
    }
    const hotspot = HOTSPOTS.find((entry) => entry.key === event.key);
    if (hotspot) {
      state.selectedHotspot = hotspot.id;
      describeHotspot(state, hotspot.id);
      hooks.onSound('click');
    }
  });

  return { clickAt, useSelected };
}
