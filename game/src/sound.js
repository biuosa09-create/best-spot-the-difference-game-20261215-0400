// Little synthesized sounds for Twin Gallery, made with oscillators so the
// game ships no audio files. The context is created on the first user
// gesture, as browsers require; until then every call is a quiet no-op,
// which also keeps the screenshot scenes silent.

let context = null;
let master = null;

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return true;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return false;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
  return true;
}

/** One enveloped note. `when` is seconds from now. */
function note(freq, { type = 'sine', when = 0, length = 0.22, gain = 0.5, slideTo = null } = {}) {
  if (!context) return;
  const start = context.currentTime + when;
  const osc = context.createOscillator();
  const env = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(gain, start + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(env).connect(master);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export const sound = {
  /** Call from any click or key press so the context may start. */
  unlock() {
    ensureContext();
  },
  found() {
    if (!ensureContext()) return;
    note(880, { type: 'triangle', length: 0.16, gain: 0.45 });
    note(1318.5, { type: 'triangle', when: 0.07, length: 0.24, gain: 0.45 });
  },
  wrong() {
    if (!ensureContext()) return;
    note(160, { type: 'square', length: 0.18, gain: 0.22, slideTo: 110 });
  },
  hint() {
    if (!ensureContext()) return;
    note(1568, { type: 'sine', length: 0.3, gain: 0.3 });
    note(2093, { type: 'sine', when: 0.09, length: 0.36, gain: 0.24 });
  },
  tick() {
    if (!ensureContext()) return;
    note(1174.7, { type: 'sine', length: 0.07, gain: 0.18 });
  },
  levelDone() {
    if (!ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      note(freq, { type: 'triangle', when: i * 0.1, length: 0.34, gain: 0.42 });
    });
  },
  win() {
    if (!ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      note(freq, { type: 'triangle', when: i * 0.13, length: 0.42, gain: 0.45 });
    });
    note(261.6, { type: 'sine', when: 0.78, length: 0.9, gain: 0.3 });
  },
  timeUp() {
    if (!ensureContext()) return;
    note(392, { type: 'triangle', length: 0.3, gain: 0.4 });
    note(311.1, { type: 'triangle', when: 0.22, length: 0.34, gain: 0.4 });
    note(261.6, { type: 'triangle', when: 0.46, length: 0.55, gain: 0.42 });
  },
  click() {
    if (!ensureContext()) return;
    note(660, { type: 'sine', length: 0.08, gain: 0.2 });
  },
};
