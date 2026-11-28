// Small Web Audio synthesiser: every beep and twang is made here, no audio files and no network.
let context = null;
let master = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.22;
  master.connect(context.destination);
  return context;
}

export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.22;
  return muted;
}

export function isMuted() {
  return muted;
}

function note(frequency, duration, type, volume, delay = 0, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type || 'triangle';
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playSound(name) {
  switch (name) {
    case 'jump':
      note(390, 0.16, 'triangle', 0.32, 0, 700);
      break;
    case 'slide':
      note(230, 0.2, 'sawtooth', 0.16, 0, 120);
      break;
    case 'corn':
      note(760, 0.08, 'sine', 0.22);
      note(1140, 0.1, 'sine', 0.16, 0.07);
      break;
    case 'feather':
      note(560, 0.1, 'triangle', 0.25);
      note(840, 0.14, 'triangle', 0.22, 0.09);
      break;
    case 'decoy':
      note(520, 0.12, 'square', 0.12, 0, 250);
      break;
    case 'hit':
      note(180, 0.28, 'sawtooth', 0.3, 0, 70);
      note(95, 0.3, 'square', 0.18);
      break;
    case 'alert':
      note(660, 0.13, 'square', 0.16);
      note(880, 0.16, 'square', 0.14, 0.14);
      break;
    case 'hide':
      note(330, 0.18, 'sine', 0.17, 0, 480);
      break;
    case 'act':
      note(392, 0.18, 'triangle', 0.24);
      note(523, 0.18, 'triangle', 0.22, 0.16);
      note(659, 0.3, 'triangle', 0.2, 0.32);
      break;
    case 'win':
      [523, 659, 784, 1046].forEach((f, i) => note(f, 0.34, 'triangle', 0.24, i * 0.14));
      break;
    case 'lose':
      [392, 330, 262, 196].forEach((f, i) => note(f, 0.3, 'sawtooth', 0.19, i * 0.17));
      break;
    default:
      note(440, 0.08, 'sine', 0.12);
  }
}
