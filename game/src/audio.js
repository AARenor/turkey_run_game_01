// Tiny original Web Audio score and effects. All sound is synthesised locally.
const NOTES = [220, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63];

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let nextBeat = 0;
  let beat = 0;

  function unlock() {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.24;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function tone(frequency, duration, kind = 'triangle', volume = 0.22, delay = 0, endFrequency = null) {
    if (!context || !master || muted) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = kind;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  function play(name) {
    unlock();
    if (name === 'jump') tone(280, 0.18, 'square', 0.14, 0, 560);
    if (name === 'slide') tone(180, 0.15, 'sawtooth', 0.1, 0, 80);
    if (name === 'berry') { tone(740, 0.1, 'sine', 0.22); tone(990, 0.13, 'sine', 0.18, 0.07); }
    if (name === 'toss') tone(340, 0.18, 'triangle', 0.2, 0, 720);
    if (name === 'hit') { tone(130, 0.28, 'sawtooth', 0.26, 0, 48); tone(76, 0.32, 'square', 0.14); }
    if (name === 'near') tone(520, 0.09, 'sine', 0.16); tone(780, 0.13, 'sine', 0.13, 0.06);
    if (name === 'stage') [392, 493.88, 587.33].forEach((note, i) => tone(note, 0.22, 'triangle', 0.18, i * 0.1));
    if (name === 'win') [392, 493.88, 587.33, 783.99].forEach((note, i) => tone(note, 0.38, 'triangle', 0.22, i * 0.13));
    if (name === 'lose') [293.66, 246.94, 196, 146.83].forEach((note, i) => tone(note, 0.3, 'triangle', 0.2, i * 0.15));
    if (name === 'click') tone(440, 0.07, 'sine', 0.14);
  }

  function music(active, act) {
    if (!context || !active || muted) return;
    const now = context.currentTime;
    if (now < nextBeat) return;
    nextBeat = now + (act === 2 ? 0.19 : 0.23);
    const note = NOTES[beat % NOTES.length] * (act === 1 ? 0.5 : 1);
    tone(note, 0.15, 'triangle', 0.035);
    if (beat % 4 === 0) tone(note / 2, 0.24, 'sine', 0.045);
    if (beat % 2 === 1) tone(1200, 0.025, 'square', 0.014);
    beat += 1;
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.24, context.currentTime, 0.02);
    return muted;
  }

  return { unlock, play, music, toggleMute, isMuted: () => muted };
}
