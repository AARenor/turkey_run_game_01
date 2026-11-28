// Boot the canvas, wire buttons and keys, and drive the fixed-size frame loop.
import { toggleMute, unlockAudio } from './audio.js';
import { createGame } from './game.js';
import { createInput } from './input.js';
import { updateInterface, showScreen } from './interface.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const game = createGame(ctx);

document.getElementById('panel-button').addEventListener('click', () => {
  unlockAudio();
  if (game.state.mode === 'paused') game.resume();
  else game.start();
});
document.getElementById('panel-button2').addEventListener('click', () => {
  unlockAudio();
  game.title();
});
window.addEventListener('keydown', (event) => {
  unlockAudio();
  if (event.code === 'Enter') {
    if (game.state.mode === 'paused') game.resume();
    else if (game.state.mode !== 'playing') game.start();
  }
  if (event.code === 'KeyR' && (game.state.mode === 'caught' || game.state.mode === 'escaped')) game.start();
  if (event.code === 'KeyP' || event.code === 'Escape') {
    if (game.state.mode === 'playing') game.pause();
    else if (game.state.mode === 'paused') game.resume();
  }
  if (event.code === 'KeyM') toggleMute();
});

showScreen('title', game.state);
let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
  previous = now;
  game.update(dt, input);
  game.draw();
  updateInterface(game.state);
  input.clearFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for the maker's browser play-test and screenshot capture.
window.__feast = { game, input, canvas };
