// The Lighthouse Keeper — every sound is synthesised with WebAudio, so the game ships
// no audio file and makes no network request. A click is a short blip, the storm is a
// low filtered-noise rumble that never stops, and the bell is a struck chime that rings
// out when the lamp is lit.
let audioContext = null;
let stormNodes = null;

/** The shared AudioContext, created on the first user gesture (browsers demand that). */
function context() {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

/** Start the storm: looped brown noise through a low-pass filter, quiet and constant. */
export function startStorm() {
  try {
    const ctx = context();
    if (stormNodes) return;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let index = 0; index < length; index += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[index] = last * 3.5;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    stormNodes = { source, gain };
  } catch {
    // Audio is decoration: a browser without it still plays the whole game.
  }
}

/** Play one named sound: 'click' for a selection, 'bell' for the lamp lighting. */
export function playSound(name) {
  try {
    const ctx = context();
    const now = ctx.currentTime;
    if (name === 'click') {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(660, now);
      oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.07);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.1);
    } else if (name === 'bell') {
      // A struck bell: a bright fundamental with a shimmering partial, fading slowly.
      for (const [frequency, volume, decay] of [[523.25, 0.16, 1.8], [784, 0.08, 1.2], [1046.5, 0.05, 0.9]]) {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + decay);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(now);
        oscillator.stop(now + decay + 0.1);
      }
    }
  } catch {
    // See startStorm: no sound must ever break the game.
  }
}
