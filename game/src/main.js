// The Last Gobble entry point: fixed-step input, sound routing, menus and render.
import { VIEW_H, VIEW_W } from './config.js';
import { createInput, inside } from './input.js';
import { createAudio } from './audio.js';
import { createGame, drainSounds, returnToTitle, startRun, togglePause, updateGame } from './simulation.js';
import { renderGame } from './render.js';
import { prepareScreenshotState } from './snapshots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const status = document.getElementById('sr');
const input = createInput(canvas);
const audio = createAudio();
const requestedShot = new URLSearchParams(window.location.search).get('shot');
const game = requestedShot ? prepareScreenshotState(requestedShot) : createGame();
let lastFrame = performance.now();
let accumulator = 0;
let muted = false;
let lastScreen = game.screen;

function announce(text) { status.textContent = text; }
function clickSound() { audio.unlock(); audio.play('click'); }

function start() {
  input.mouse.clicked = false;
  audio.unlock(); audio.play('click'); startRun(game);
  announce('Escape started. Jump with Space, slide with S, sprint with Shift, throw corn with E or click.');
}

function handleGlobalKeys() {
  if (input.anyPressed('KeyM')) {
    muted = audio.toggleMute(); game.muted = muted;
    announce(muted ? 'Sound muted.' : 'Sound on.');
  }
  if (input.anyPressed('KeyP', 'Escape')) {
    if (game.screen === 'playing' || game.screen === 'paused') {
      togglePause(game); audio.play('click');
      announce(game.screen === 'paused' ? 'Game paused.' : 'Escape resumed.');
    }
  }
  if (input.anyPressed('KeyR') && !requestedShot) restart();
  if (input.anyPressed('Enter') && !requestedShot) {
    if (game.screen === 'title' || game.screen === 'caught' || game.screen === 'escaped') start();
    else if (game.screen === 'paused') togglePause(game);
  }
}

function handleMenuClicks() {
  if (!input.mouse.clicked || requestedShot) return;
  const mouse = input.mouse;
  if (game.screen === 'title' && inside(mouse, { x: 92, y: 546, w: 318, h: 68 })) start();
  else if ((game.screen === 'caught' || game.screen === 'escaped') && inside(mouse, { x: 490, y: 548, w: 300, h: 62 })) restart();
  else if ((game.screen === 'caught' || game.screen === 'escaped') && inside(mouse, { x: 814, y: 548, w: 220, h: 62 })) { clickSound(); returnToTitle(game); announce('Title screen.'); }
  else if (game.screen === 'paused' && inside(mouse, { x: 490, y: 404, w: 300, h: 62 })) { clickSound(); togglePause(game); }
}

function frame(now) {
  const realDt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  handleGlobalKeys();
  handleMenuClicks();
  if (!requestedShot) {
    accumulator += realDt;
    while (accumulator >= 1 / 60) {
      updateGame(game, 1 / 60, input);
      accumulator -= 1 / 60;
    }
  }
  if (game.screen !== lastScreen) {
    if (game.screen === 'caught') announce(`Caught. ${game.reason} Press R to try again.`);
    if (game.screen === 'escaped') announce(`Escaped! ${game.reason} Score ${Math.floor(game.score)}. Press R to run again.`);
    lastScreen = game.screen;
  }
  audio.music(game.screen === 'playing' && game.transition <= 0, game.act);
  renderGame(ctx, game, input.mouse, now / 1000);
  input.endFrame();
  requestAnimationFrame(frame);
}

announce(requestedShot ? 'The Last Gobble screenshot state.' : 'The Last Gobble. Press Enter or choose Start Escape.');
requestAnimationFrame(frame);
