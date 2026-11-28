// Tiny original sound kit made from oscillators and filtered noise. Nothing is
// downloaded: every chirp, thud and fanfare is synthesised at run time.

let context = null;
let muted = false;

export function unlockAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  context = new AudioContextClass();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function note(freq, when, duration, type, volume, slideTo) {
  if (!context || muted) return;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, when + duration);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(gain).connect(context.destination);
  osc.start(when);
  osc.stop(when + duration + 0.02);
}

function thud(when, volume) {
  if (!context || muted) return;
  const length = Math.floor(context.sampleRate * 0.18);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(when);
}

export function playSound(name) {
  if (!context || muted) return;
  const t = context.currentTime;
  if (name === 'step') note(210, t, 0.07, 'triangle', 0.035, 160);
  if (name === 'corn') { note(880, t, 0.1, 'sine', 0.09, 1300); note(1320, t + 0.05, 0.1, 'sine', 0.05); }
  if (name === 'spot') { note(660, t, 0.12, 'square', 0.05); note(880, t + 0.1, 0.14, 'square', 0.05); }
  if (name === 'hit') { thud(t, 0.18); note(180, t, 0.3, 'sawtooth', 0.08, 70); }
  if (name === 'hide') note(330, t, 0.18, 'sine', 0.06, 180);
  if (name === 'toss') note(520, t, 0.14, 'triangle', 0.05, 900);
  if (name === 'gate') { note(520, t, 0.11, 'square', 0.05); note(780, t + 0.1, 0.16, 'square', 0.06); }
  if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => note(f, t + i * 0.13, 0.24, 'triangle', 0.09));
  if (name === 'lose') [420, 330, 250, 180].forEach((f, i) => note(f, t + i * 0.16, 0.3, 'sawtooth', 0.07));
}
