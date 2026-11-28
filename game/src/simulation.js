// Deterministic escape simulation: movement, stamina, farmer pressure, pickups,
// decoy choices, fair collisions and the three-act win/fail state machine.
import { ACTS, GOAL_DISTANCE, GROUND, PLAYER_X, RUN_SECONDS } from './config.js';
import { hazardBox, visibleCranberries, visibleHazards } from './hazards.js';

function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

export function createGame() {
  return {
    screen: 'title', previousScreen: 'title', act: 0, elapsed: 0, distance: 0,
    score: 0, best: readBest(), lives: 3, stamina: 100, decoyCharges: 3,
    gap: 390, farmerMood: 'chasing', decoyLife: 0, decoy: null,
    player: { y: GROUND, vy: 0, grounded: true, slide: 0, invincible: 0, stun: 0, pose: 'run' },
    resolved: new Set(), collected: new Set(), particles: [], floats: [],
    banner: null, transition: 0, flash: 0, shake: 0, combo: 1, comboTime: 0,
    outcome: '', reason: '', soundEvents: [], muted: false, customHazards: null,
    customBerries: null, berries: 0, nearMisses: 0, decoysUsed: 0, resultBonus: 0,
  };
}

function readBest() {
  try { return Number(localStorage.getItem('last-gobble-best')) || 0; } catch { return 0; }
}

function saveBest(score) {
  try { localStorage.setItem('last-gobble-best', String(Math.max(score, readBest()))); } catch { /* storage is optional */ }
}

export function startRun(game) {
  Object.assign(game, createGame());
  game.screen = 'playing';
  game.banner = { title: 'RUN, GOBBLE, RUN!', detail: 'The farmer has seen his dinner escape', life: 2.2, color: '#ffd678' };
  game.soundEvents.push('stage');
}

export function returnToTitle(game) {
  const best = game.best;
  Object.assign(game, createGame());
  game.best = best;
}

export function togglePause(game) {
  if (game.screen === 'playing') { game.previousScreen = game.screen; game.screen = 'paused'; }
  else if (game.screen === 'paused') game.screen = 'playing';
}

function burst(game, x, y, color, count = 12) {
  for (let i = 0; i < count; i += 1) {
    const angle = i / count * Math.PI * 2;
    const speed = 55 + (i % 4) * 24;
    game.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40, life: 0.65 + (i % 3) * 0.1, color, size: 3 + i % 4 });
  }
}

function float(game, x, y, text, color = '#ffe091') {
  game.floats.push({ x, y, text, color, life: 1.05 });
}

function finishRun(game, outcome, reason) {
  if (game.screen !== 'playing') return;
  game.screen = outcome;
  game.outcome = outcome;
  game.reason = reason;
  if (outcome === 'escaped') {
    const bonus = game.lives * 350 + Math.floor(game.stamina) * 3;
    game.resultBonus = bonus;
    game.score += bonus;
  }
  game.best = Math.max(game.best, Math.floor(game.score));
  saveBest(game.best);
  game.soundEvents.push(outcome === 'escaped' ? 'win' : 'lose');
}

function hit(game, reason, x, y) {
  if (game.player.invincible > 0 || game.screen !== 'playing') return;
  game.lives -= 1;
  game.player.invincible = 1.7;
  game.player.stun = 0.48;
  game.gap = Math.max(50, game.gap - 92);
  game.flash = 0.32; game.shake = 13;
  game.combo = 1; game.comboTime = 0;
  game.banner = { title: 'FEATHERS FLY!', detail: reason, life: 1.25, color: '#ff9175' };
  float(game, x, y - 30, '−1 FEATHER', '#ff9a78');
  burst(game, x, y - 30, '#e9a65c', 18);
  game.soundEvents.push('hit');
  if (game.lives <= 0) finishRun(game, 'caught', reason);
}

function throwDecoy(game, mouse) {
  if (game.decoyCharges <= 0 || game.decoyLife > 0 || game.screen !== 'playing') {
    if (game.decoyCharges <= 0) float(game, PLAYER_X, game.player.y - 130, 'NO CORN', '#ffc778');
    return;
  }
  const forward = mouse.x >= PLAYER_X;
  const targetX = forward ? clamp(mouse.x, PLAYER_X + 130, 1160) : clamp(mouse.x, 40, PLAYER_X - 70);
  const targetY = clamp(mouse.y, 270, GROUND - 30);
  game.decoy = { x: PLAYER_X - 25, y: game.player.y - 72, startX: PLAYER_X - 25, startY: game.player.y - 72, targetX, targetY, progress: 0 };
  game.decoyLife = 2.9;
  game.decoyCharges -= 1;
  game.decoysUsed += 1;
  game.gap = Math.min(500, game.gap + 92);
  game.farmerMood = 'distracted';
  game.banner = { title: 'CORN SIDE!', detail: 'The farmer took the bait', life: 1.1, color: '#ffe08a' };
  game.soundEvents.push('toss');
}

function updatePlayer(game, dt, input) {
  const player = game.player;
  player.invincible = Math.max(0, player.invincible - dt);
  player.stun = Math.max(0, player.stun - dt);
  player.slide = Math.max(0, player.slide - dt);
  const wantsJump = input.anyPressed('Space', 'ArrowUp', 'KeyW');
  const wantsSlide = input.down('KeyS', 'ArrowDown');
  if (wantsJump && player.grounded && player.stun <= 0) {
    player.vy = -820; player.grounded = false; player.slide = 0;
    game.soundEvents.push('jump');
    burst(game, PLAYER_X - 12, GROUND - 3, '#d9bd82', 6);
  }
  if (wantsSlide && player.grounded && player.slide <= 0 && player.stun <= 0) {
    player.slide = 0.74; game.soundEvents.push('slide');
    burst(game, PLAYER_X - 30, GROUND - 5, '#c6a373', 7);
  }
  if (!player.grounded) {
    if (wantsSlide) player.vy += 1050 * dt;
    player.vy += 2000 * dt;
    player.y += player.vy * dt;
    if (player.y >= GROUND) { player.y = GROUND; player.vy = 0; player.grounded = true; }
  }
  player.pose = player.slide > 0 ? 'slide' : (!player.grounded ? 'jump' : 'run');
}

function updateDecoy(game, dt) {
  if (game.decoyLife <= 0) { game.decoy = null; game.farmerMood = 'chasing'; return; }
  game.decoyLife -= dt;
  game.decoy.progress = Math.min(1, game.decoy.progress + dt * 1.75);
  const t = game.decoy.progress;
  game.decoy.x = game.decoy.startX + (game.decoy.targetX - game.decoy.startX) * t;
  game.decoy.y = game.decoy.startY + (game.decoy.targetY - game.decoy.startY) * t - Math.sin(t * Math.PI) * 110;
  game.gap = Math.min(510, game.gap + 35 * dt);
  if (game.decoyLife <= 0) { game.decoy = null; game.farmerMood = 'chasing'; }
}

function updateHazardsAndPickups(game) {
  const p = game.player;
  const playerBox = { x: PLAYER_X - 31, y: p.y - (p.slide > 0 ? 49 : 112), w: 62, h: p.slide > 0 ? 49 : 112 };
  for (const hazard of visibleHazards(game)) {
    if (!hazard.id || game.resolved.has(hazard.id)) continue;
    const box = hazardBox(hazard);
    const safeSlide = hazard.type === 'puddle' && p.slide > 0;
    if (!safeSlide && overlap(playerBox, box)) {
      game.resolved.add(hazard.id);
      const reasons = { fence: 'The fence clipped your feathers', hay: 'A hay bale stopped the getaway', puddle: 'Too slow for the muddy patch', beam: 'The pantry beam needed a slide', crate: 'The supper crate was in the way', knife: 'The carving knife found a feather', oven: 'The oven was hotter than expected' };
      hit(game, reasons[hazard.type] || 'Dinner nearly won', PLAYER_X, p.y - 50);
    } else if (box.x + box.w < PLAYER_X - 36) {
      game.resolved.add(hazard.id);
      game.nearMisses += 1;
      game.combo = Math.min(5, game.combo + 1); game.comboTime = 3;
      const points = 75 * game.combo;
      game.score += points;
      float(game, PLAYER_X + 35, p.y - 130, `NARROW! +${points}`, '#cce3a0');
      game.soundEvents.push('near');
    }
  }
  for (const berry of visibleCranberries(game)) {
    if (!berry.id || game.collected.has(berry.id) || berry.taken) continue;
    if (Math.hypot(berry.x - PLAYER_X, berry.y - (p.y - 60)) < 40) {
      game.collected.add(berry.id); berry.taken = true; game.berries += 1;
      game.score += 100; game.gap = Math.min(510, game.gap + 8);
      burst(game, berry.x, berry.y, '#e95b50', 8);
      float(game, berry.x, berry.y - 20, '+100', '#ffd47c');
      game.soundEvents.push('berry');
    }
  }
}

function updateEffects(game, dt) {
  game.flash = Math.max(0, game.flash - dt);
  game.shake = Math.max(0, game.shake - dt * 25);
  game.transition = Math.max(0, game.transition - dt);
  game.comboTime = Math.max(0, game.comboTime - dt);
  if (game.comboTime <= 0) game.combo = 1;
  if (game.banner) { game.banner.life -= dt; if (game.banner.life <= 0) game.banner = null; }
  for (const particle of game.particles) {
    particle.x += particle.vx * dt; particle.y += particle.vy * dt;
    particle.vy += 180 * dt; particle.life -= dt;
  }
  game.particles = game.particles.filter((particle) => particle.life > 0);
  for (const item of game.floats) { item.y -= 35 * dt; item.life -= dt; }
  game.floats = game.floats.filter((item) => item.life > 0);
}

export function updateGame(game, dt, input) {
  if (game.screen !== 'playing') return;
  const wantsSprint = input.down('ShiftLeft', 'ShiftRight') && game.stamina > 1 && game.player.stun <= 0;
  if (wantsSprint) game.stamina = Math.max(0, game.stamina - 31 * dt);
  else game.stamina = Math.min(100, game.stamina + 19 * dt);
  const rate = wantsSprint ? 1.24 : 1;
  game.sprinting = wantsSprint;
  game.elapsed += dt * rate;
  game.distance = Math.min(GOAL_DISTANCE, game.elapsed / RUN_SECONDS * GOAL_DISTANCE);
  game.score += dt * rate * 24;
  const act = Math.min(2, Math.floor(game.elapsed / 16));
  if (act !== game.act) {
    game.act = act; game.transition = 1.8;
    game.decoyCharges = Math.min(3, game.decoyCharges + 1);
    game.gap = Math.min(500, game.gap + 45);
    game.score += 300;
    game.banner = null;
    game.soundEvents.push('stage');
  }
  updatePlayer(game, dt, input);
  if (input.anyPressed('KeyE') || input.mouse.clicked) throwDecoy(game, input.mouse);
  updateDecoy(game, dt);
  const pressure = (6.4 + game.act * 2.5) * rate;
  game.gap -= pressure * dt;
  if (wantsSprint) game.gap += 6 * dt;
  updateHazardsAndPickups(game);
  updateEffects(game, dt);

  if (game.screen === 'playing' && game.gap <= 62) finishRun(game, 'caught', 'The farmer closed the gap and caught your tail feathers');
  if (game.screen === 'playing' && game.elapsed >= RUN_SECONDS) finishRun(game, 'escaped', 'Through the garden door — Thanksgiving dinner is cancelled!');
}

export function drainSounds(game) {
  const events = game.soundEvents;
  game.soundEvents = [];
  return events;
}

export function actInfo(game) { return ACTS[game.act]; }
