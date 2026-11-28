// Rules of the chase: movement, the farmer's search, hazards, pickups and the
// three-stage escape. Pure simulation: drawing lives in render.js.

import { ARENA, RULES, STAGES } from './config.js';
import { knifePoint } from './art.js';

const TAU = Math.PI * 2;

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

function angleDifference(a, b) {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
}

function burst(game, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * TAU;
    const speed = 30 + Math.random() * 90;
    game.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.5 + Math.random() * 0.5, color });
  }
}

function float(game, x, y, text, color) {
  game.floats.push({ x, y, text, color, life: 1.2 });
}

export function createGame() {
  const game = {
    screen: 'title',
    stageIndex: 0,
    stage: STAGES[0],
    time: 0,
    remaining: RULES.totalTime,
    turkey: { x: 75, y: 250, facing: { x: 1, y: 0 }, hidden: false, invulnerable: 0, moving: false },
    farmer: { x: 420, y: 90, facing: { x: -1, y: 0 }, state: 'PATROL', alert: 0, waypoint: 1, chase: 0, search: 0, target: null, bubble: 0 },
    corn: [],
    decoys: [],
    particles: [],
    floats: [],
    score: 0,
    best: 0,
    combo: 1,
    comboTime: 0,
    lives: RULES.lives,
    stamina: RULES.staminaMax,
    collected: 0,
    distance: 0,
    decoyCharges: 3,
    banner: { text: '', detail: '', life: 0 },
    flash: 0,
    shake: 0,
    spotted: false,
    result: '',
    outcome: '',
    soundEvents: [],
  };
  return game;
}

export function enterStage(game, index) {
  game.stageIndex = index;
  game.stage = STAGES[index];
  game.turkey.x = 70;
  game.turkey.y = 250;
  game.turkey.facing = { x: 1, y: 0 };
  game.turkey.invulnerable = Math.max(game.turkey.invulnerable, 0.8);
  game.farmer = {
    x: game.stage.patrol[0][0], y: game.stage.patrol[0][1], facing: { x: 1, y: 0 },
    state: 'PATROL', alert: 0, waypoint: 1, chase: 0, search: 0, target: null, bubble: 0,
  };
  game.corn = game.stage.corn.map(([x, y]) => ({ x, y, taken: false }));
  game.decoys = [];
  game.collected = 0;
  game.spotted = false;
  game.decoyCharges = 3;
  game.banner = { text: `STAGE ${index + 1}`, detail: game.stage.name, life: 1.5 };
}

export function startRun(game) {
  game.screen = 'play';
  game.time = 0;
  game.remaining = RULES.totalTime;
  game.score = 0;
  game.combo = 1;
  game.comboTime = 0;
  game.lives = RULES.lives;
  game.stamina = RULES.staminaMax;
  game.distance = 0;
  game.particles = [];
  game.floats = [];
  game.flash = 0;
  game.shake = 0;
  game.result = '';
  game.outcome = '';
  game.turkey.invulnerable = 0;
  enterStage(game, 0);
  game.banner = { text: 'RUN!', detail: 'Grab 2 corn, then reach the exit', life: 2.2 };
}

export function finishRun(game, outcome, reason) {
  game.screen = outcome === 'win' ? 'win' : 'lose';
  game.result = outcome;
  game.outcome = reason;
  game.best = Math.max(game.best, game.score);
  game.soundEvents.push(outcome === 'win' ? 'win' : 'lose');
}

function hit(game, reason, x, y) {
  if (game.turkey.invulnerable > 0 || game.screen !== 'play') return;
  game.lives -= 1;
  game.turkey.invulnerable = RULES.hitCooldown;
  game.flash = 0.35;
  game.shake = 9;
  game.combo = 1;
  game.comboTime = 0;
  game.banner = { text: 'OUCH!', detail: reason, life: 1.2 };
  float(game, x, y - 18, '-1 LIFE', '#ff6b4d');
  burst(game, x, y, '#ffb05b', 14);
  game.soundEvents.push('hit');
  if (game.lives <= 0) finishRun(game, 'lose', reason);
}

function blockedByBale(game, ax, ay, bx, by) {
  for (const [bx0, by0] of game.stage.bales) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSq = dx * dx + dy * dy || 1;
    const t = clamp(((bx0 - ax) * dx + (by0 - ay) * dy) / lengthSq, 0, 1);
    const px = ax + dx * t;
    const py = ay + dy * t;
    if (Math.hypot(px - bx0, py - by0) < 29) return true;
  }
  return false;
}

function visibleToFarmer(game) {
  const farmer = game.farmer;
  const turkey = game.turkey;
  if (turkey.hidden) return false;
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const distance = Math.hypot(dx, dy);
  if (distance > RULES.visionRange) return false;
  const heading = Math.atan2(farmer.facing.y, farmer.facing.x);
  if (angleDifference(Math.atan2(dy, dx), heading) > RULES.visionAngle) return false;
  return !blockedByBale(game, farmer.x, farmer.y, turkey.x, turkey.y);
}

function updateFarmer(game, dt) {
  const farmer = game.farmer;
  const turkey = game.turkey;
  const sees = visibleToFarmer(game);
  if (sees) {
    farmer.alert = clamp(farmer.alert + dt * 0.85, 0, 1);
    farmer.lastSeen = { x: turkey.x, y: turkey.y };
    if (farmer.alert >= 1 && farmer.state !== 'CHASE') {
      farmer.state = 'CHASE';
      farmer.chase = 5;
      farmer.bubble = 1.2;
      game.spotted = true;
      game.banner = { text: 'SPOTTED!', detail: 'Hide behind hay or toss corn', life: 1.2 };
      game.soundEvents.push('spot');
    }
  } else {
    farmer.alert = clamp(farmer.alert - dt * 0.3, 0, 1);
  }

  let target = null;
  let speed = RULES.farmerSpeed;
  if (farmer.state === 'CHASE') {
    farmer.chase -= dt;
    target = sees ? turkey : farmer.lastSeen;
    speed = RULES.chaseSpeed;
    if (!sees && farmer.chase <= 0) {
      farmer.state = 'SEARCH';
      farmer.search = 2.6;
    }
  } else if (farmer.state === 'SEARCH') {
    farmer.search -= dt;
    target = farmer.lastSeen;
    speed = RULES.farmerSpeed * 0.85;
    if (farmer.search <= 0) farmer.state = 'PATROL';
  } else {
    const lure = game.decoys.find((decoy) => decoy.life > 0 && Math.hypot(decoy.x - farmer.x, decoy.y - farmer.y) < 230);
    if (lure) {
      farmer.state = 'LURED';
      farmer.target = lure;
      farmer.chase = 3.2;
      farmer.bubble = 1.2;
    } else {
      target = { x: game.stage.patrol[farmer.waypoint][0], y: game.stage.patrol[farmer.waypoint][1] };
    }
  }
  if (farmer.state === 'LURED') {
    farmer.chase -= dt;
    target = farmer.target && farmer.target.life > 0 ? farmer.target : null;
    speed = RULES.farmerSpeed * 0.92;
    if (farmer.chase <= 0 || !target) farmer.state = 'PATROL';
  }

  if (target) {
    const dx = target.x - farmer.x;
    const dy = target.y - farmer.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 5) {
      farmer.x = clamp(farmer.x + (dx / distance) * speed * dt, 20, ARENA.w - 20);
      farmer.y = clamp(farmer.y + (dy / distance) * speed * dt, 30, ARENA.h - 20);
      farmer.facing = { x: dx / distance, y: dy / distance };
    } else if (farmer.state === 'PATROL') {
      farmer.waypoint = (farmer.waypoint + 1) % game.stage.patrol.length;
    }
  }
  farmer.bubble = Math.max(0, farmer.bubble - dt);
}

function tossCorn(game, input) {
  if (game.decoyCharges <= 0) {
    float(game, game.turkey.x, game.turkey.y - 24, 'NO CORN', '#ffd06d');
    return;
  }
  let tx = input.mouse.sx - ARENA.x;
  let ty = input.mouse.sy - ARENA.y;
  const mouseInside = tx >= 0 && tx <= ARENA.w && ty >= 0 && ty <= ARENA.h && (input.mouse.clicked || input.anyPressed(['KeyE']));
  if (!mouseInside) {
    tx = game.turkey.x + game.turkey.facing.x * 130;
    ty = game.turkey.y + game.turkey.facing.y * 130;
  }
  game.decoys.push({
    x: clamp(tx, 20, ARENA.w - 20), y: clamp(ty, 30, ARENA.h - 20),
    life: 3.5,
  });
  game.decoyCharges -= 1;
  game.soundEvents.push('toss');
  float(game, game.turkey.x, game.turkey.y - 24, 'CORN TOSS!', '#ffe08a');
}

export function updateGame(game, dt, input) {
  if (game.screen !== 'play') return;
  game.time += dt;
  game.remaining = Math.max(0, game.remaining - dt);
  game.flash = Math.max(0, game.flash - dt);
  game.shake = Math.max(0, game.shake - dt);
  game.banner.life = Math.max(0, game.banner.life - dt);
  game.turkey.invulnerable = Math.max(0, game.turkey.invulnerable - dt);
  game.comboTime = Math.max(0, game.comboTime - dt);
  if (game.comboTime === 0) game.combo = 1;

  if (game.remaining <= 0) {
    finishRun(game, 'lose', 'The Thanksgiving feast is served');
    return;
  }

  const axis = input.axis();
  const wantsHide = input.down('ShiftLeft') || input.down('ShiftRight') || input.down('KeyH') || input.down('KeyC');
  const nearBale = game.stage.bales.some(([bx, by]) => Math.hypot(bx - game.turkey.x, by - game.turkey.y) < 40);
  game.turkey.hidden = wantsHide && nearBale;
  const sprinting = input.down('Space') && game.stamina > 1 && !game.turkey.hidden;
  let speed = sprinting ? RULES.sprintSpeed : RULES.turkeySpeed;
  if (sprinting) game.stamina = Math.max(0, game.stamina - 26 * dt);
  else game.stamina = Math.min(RULES.staminaMax, game.stamina + 16 * dt);
  if (game.turkey.hidden) speed = 0;
  if (axis.x || axis.y) {
    const oldX = game.turkey.x;
    const oldY = game.turkey.y;
    game.turkey.x = clamp(game.turkey.x + axis.x * speed * dt, 22, ARENA.w - 22);
    game.turkey.y = clamp(game.turkey.y + axis.y * speed * dt, 72, ARENA.h - 22);
    game.turkey.facing = { x: axis.x, y: axis.y };
    game.distance += Math.hypot(game.turkey.x - oldX, game.turkey.y - oldY);
    game.turkey.moving = true;
  } else {
    game.turkey.moving = false;
  }

  if (input.anyPressed(['KeyE']) || input.mouse.clicked) tossCorn(game, input);
  if (input.anyPressed(['KeyM'])) game.soundEvents.push('mute');
  if (input.anyPressed(['KeyP'])) game.soundEvents.push('pause');

  updateFarmer(game, dt);

  for (const kernel of game.corn) {
    if (!kernel.taken && Math.hypot(kernel.x - game.turkey.x, kernel.y - game.turkey.y) < 24) {
      kernel.taken = true;
      game.collected += 1;
      const gained = 100 * game.combo;
      game.score += gained;
      game.combo = Math.min(5, game.combo + 1);
      game.comboTime = 3;
      float(game, kernel.x, kernel.y - 12, `+${gained}`, '#ffe27d');
      burst(game, kernel.x, kernel.y, '#ffd95e', 9);
      game.soundEvents.push('corn');
    }
  }

  for (const decoy of game.decoys) {
    decoy.life -= dt;
    if (Math.hypot(decoy.x - game.turkey.x, decoy.y - game.turkey.y) < 22 && decoy.life > 2.9) {
      game.collected = Math.min(RULES.cornPerStage, game.collected + 1);
      game.score += 60;
      float(game, decoy.x, decoy.y - 10, '+60', '#ffe27d');
    }
  }
  game.decoys = game.decoys.filter((decoy) => decoy.life > 0);

  if (!game.turkey.hidden && Math.hypot(game.farmer.x - game.turkey.x, game.farmer.y - game.turkey.y) < 27) {
    hit(game, 'The farmer grabbed the turkey', game.turkey.x, game.turkey.y);
  }

  if (game.stage.oven && game.screen === 'play') {
    const oven = game.stage.oven;
    if (game.turkey.x > oven.x + 8 && game.turkey.x < oven.x + oven.w - 8 && game.turkey.y > oven.y + 26 && game.turkey.y < oven.y + oven.h) {
      hit(game, 'The oven was too hot', game.turkey.x, game.turkey.y);
    }
  }
  if (game.screen === 'play') {
    for (const knife of game.stage.knives) {
      const point = knifePoint(knife, game.time);
      const tipX = point.x + Math.sin(point.angle) * 70;
      const tipY = point.y + Math.cos(point.angle) * 70;
      if (Math.hypot(tipX - game.turkey.x, tipY - game.turkey.y) < 16) {
        hit(game, 'The carving knife got you', game.turkey.x, game.turkey.y);
      }
    }
  }


  const exit = game.stage.exit;
  const exitOpen = game.collected >= RULES.cornPerStage;
  if (exitOpen && game.screen === 'play' && game.turkey.x > exit.x - 8 && game.turkey.x < exit.x + exit.w + 8 && game.turkey.y > exit.y - 8 && game.turkey.y < exit.y + exit.h + 8) {
    game.score += 500 + Math.floor(game.remaining) * 5;
    game.soundEvents.push('gate');
    burst(game, exit.x + exit.w / 2, exit.y + exit.h / 2, '#ffe49a', 20);
    if (game.stageIndex === STAGES.length - 1) finishRun(game, 'win', 'Out through the cat flap, dinner cancelled');
    else enterStage(game, game.stageIndex + 1);
  }

  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
  for (const f of game.floats) { f.y -= 24 * dt; f.life -= dt; }
  game.floats = game.floats.filter((f) => f.life > 0);
}

export function exitIsOpen(game) {
  return game.collected >= RULES.cornPerStage;
}
