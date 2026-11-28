// Entry point for Turkey Trot: Breakout. Starts the loop, routes menu clicks,
// drains sound events and freezes fixed game states for browser screenshots.

import { ARENA, RULES } from './config.js';
import { createInput } from './input.js';
import { playSound, toggleMute, unlockAudio } from './audio.js';
import { createGame, enterStage, finishRun, startRun, updateGame } from './world.js';
import { BUTTONS, drawGame } from './render.js';
import { label } from './art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const status = document.getElementById('sr');
const input = createInput(canvas);
const game = createGame();
const shot = new URLSearchParams(window.location.search).get('shot');
let paused = false;
let lastFrame = performance.now();

function inside(rect) {
  return input.mouse.sx >= rect.x && input.mouse.sx <= rect.x + rect.w
    && input.mouse.sy >= rect.y && input.mouse.sy <= rect.y + rect.h;
}

function announce(text) {
  status.textContent = text;
}

function start() {
  unlockAudio();
  startRun(game);
  paused = false;
  announce('The turkey is running. Reach the exit in each of three stages.');
}

function restart() {
  unlockAudio();
  startRun(game);
  paused = false;
  announce('New run started.');
}

function handleMenus() {
  if (game.screen === 'title') {
    if (input.mouse.clicked && inside(BUTTONS.start)) start();
    else if (input.pressed('Enter') || input.pressed('Space')) start();
  } else if (game.screen === 'win' || game.screen === 'lose') {
    if (input.mouse.clicked && inside(BUTTONS.restart)) restart();
    else if (input.pressed('Enter') || input.pressed('KeyR')) restart();
  } else if (input.pressed('KeyP') || input.pressed('Escape')) {
    paused = !paused;
    announce(paused ? 'Paused.' : 'Running.');
  }
  if (input.pressed('KeyM')) toggleMute();
}

function drainSounds() {
  for (const event of game.soundEvents.splice(0)) {
    if (event === 'mute') toggleMute();
    else playSound(event);
  }
}

function drawPausedOverlay() {
  ctx.fillStyle = '#0b1218bb';
  ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  label(ctx, 'PAUSED', ARENA.x + ARENA.w / 2, ARENA.y + 210, 40, '#ffd987', 'center');
  label(ctx, 'press P to keep running', ARENA.x + ARENA.w / 2, ARENA.y + 250, 16, '#e8d6b3', 'center');
}

function frame(now) {
  const dt = Math.min(0.04, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  if (!shot) {
    handleMenus();
    if (game.screen === 'play' && !paused) updateGame(game, dt, input);
    drainSounds();
    drawGame(ctx, game, input.mouse);
    if (paused && game.screen === 'play') drawPausedOverlay();
  } else {
    drawGame(ctx, game, { sx: -100, sy: -100 });
  }
  input.endFrame();
  requestAnimationFrame(frame);
}

// Each pose below is a real game state rendered by the same drawGame path as
// normal play; only the initial state is set, so the screenshots are renders
// of this game's own code rather than assembled images.
function prepareShot(name) {
  if (name === 'title') {
    game.time = 1.4;
    game.best = 12450;
    return;
  }
  if (name === 'win') {
    startRun(game);
    game.score = 12450;
    game.best = 12450;
    game.distance = 1840;
    game.remaining = 11;
    game.time = 3.2;
    finishRun(game, 'win', 'Out through the cat flap, dinner cancelled');
    return;
  }
  if (name === 'caught') {
    startRun(game);
    game.score = 4900;
    game.best = 12450;
    game.distance = 1080;
    game.remaining = 46;
    game.lives = 0;
    game.time = 4.2;
    finishRun(game, 'lose', 'The farmer caught the turkey by the barn door');
    return;
  }
  startRun(game);
  if (name === 'cover') {
    enterStage(game, 2);
    game.collected = RULES.cornPerStage;
    game.corn.forEach((kernel) => { kernel.taken = true; });
    game.turkey.x = 312;
    game.turkey.y = 276;
    game.turkey.facing = { x: 0.85, y: -0.52 };
    game.turkey.moving = true;
    game.farmer.x = 452;
    game.farmer.y = 172;
    game.farmer.facing = { x: -0.9, y: 0.45 };
    game.farmer.state = 'CHASE';
    game.farmer.bubble = 0;
    game.spotted = true;
    game.time = 1.5;
    game.score = 12450;
    game.combo = 3;
    game.remaining = 63;
    game.decoyCharges = 2;
    game.stamina = 74;
    game.distance = 1240;
    game.banner = { text: 'OVEN AHEAD!', detail: 'Keep moving — time your crossing', life: 1.2 };
  } else if (name === 'barn') {
    enterStage(game, 1);
    game.collected = 1;
    game.corn[0].taken = true;
    game.turkey.x = 168;
    game.turkey.y = 296;
    game.turkey.facing = { x: 0.6, y: -0.8 };
    game.turkey.moving = true;
    game.farmer.x = 412;
    game.farmer.y = 182;
    game.farmer.facing = { x: -1, y: 0.4 };
    game.farmer.state = 'CHASE';
    game.farmer.alert = 1;
    game.farmer.bubble = 1;
    game.spotted = true;
    game.time = 2;
    game.score = 7200;
    game.combo = 3;
    game.remaining = 72;
    game.distance = 910;
    game.banner = { text: 'MIND THE KNIFE!', detail: 'Keep moving. Time your crossing.', life: 1.2 };
  } else {
    enterStage(game, 0);
    game.collected = RULES.cornPerStage;
    game.corn.forEach((kernel) => { kernel.taken = true; });
    game.turkey.x = 260;
    game.turkey.facing = { x: 1, y: 0 };
    game.farmer.x = 390;
    game.farmer.facing = { x: -1, y: 0.35 };
    game.farmer.state = 'CHASE';
    game.farmer.alert = 1;
    game.farmer.bubble = 1;
    game.spotted = true;
    game.time = 2.2;
    game.score = 3120;
    game.remaining = 84;
    game.distance = 620;
    game.banner = { text: 'SPOTTED!', detail: 'Hide behind hay or toss corn', life: 1.2 };
  }
}

if (shot) prepareShot(shot);
announce('Turkey Trot: a turkey escape game. Press Start Escape to play.');
requestAnimationFrame(frame);
