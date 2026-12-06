// The Lighthouse Keeper — boot and the one loop: input is read as it arrives, the storm
// advances in fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game has one scene and one win: light the lamp
// before the ship hits the rocks.
//
// ?seed=N fixes the storm's rain and foam. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { STEP } from './config.js';
import { advanceState, createState } from './state.js';
import { drawGame } from './render.js';
import { createInput } from './input.js';
import { playSound, startStorm } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(canvas.clientWidth * ratio);
  canvas.height = Math.floor(canvas.clientHeight * ratio);
}

function runShot(name) {
  const state = stageShot(name, seed);
  fitCanvas();
  let painted = 0;
  function paint() {
    drawGame(ctx, state, canvas.width, canvas.height);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let state = createState(seed);
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the dialogue as it changes.
  function announce() {
    status.textContent = `${state.speaker}: ${state.line}`;
  }

  const input = createInput(canvas, state, {
    onUse(result) {
      if (result === 'light' && state.won) playSound('bell');
      else playSound('click');
      announce();
    },
    onSelect() {
      playSound('click');
      announce();
    },
    onRestart() {
      // Replace the contents of the same object, so the input handlers that hold
      // this state keep working: a fresh storm, a dark lamp, a fogged lens.
      Object.assign(state, createState(seed));
      announce();
    },
    onSound(name) {
      playSound(name);
      announce();
    },
  });

  // The first gesture wakes the audio; the storm rumble starts with it.
  function wakeAudio() {
    startStorm();
    document.removeEventListener('pointerdown', wakeAudio);
    document.removeEventListener('keydown', wakeAudio);
  }
  document.addEventListener('pointerdown', wakeAudio);
  document.addEventListener('keydown', wakeAudio);

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      advanceState(state, STEP);
      accumulator -= STEP;
    }
    drawGame(ctx, state, canvas.width, canvas.height);
  }

  announce();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
