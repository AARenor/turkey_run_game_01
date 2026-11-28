// Everything the player sees: the flight HUD, the arena and the title/end
// screens. This file only draws; it never changes game state.

import { ARENA, PALETTE, RULES, STAGES, VIEW_H, VIEW_W } from './config.js';
import {
  drawCorn, drawExit, drawFarmer, drawFence, drawGround, drawHayBale, drawKnife, drawOven,
  drawSpeech, drawStars, drawTurkey, knifePoint, label, meter, panel, rounded,
} from './art.js';
import { exitIsOpen } from './world.js';

export const BUTTONS = {
  start: { x: 402, y: 426, w: 220, h: 54 },
  restart: { x: 402, y: 458, w: 220, h: 54 },
};

function box(ctx, x, y, w, h, fill, stroke = '#e9b45c') {
  rounded(ctx, x, y, w, h, 7);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function checkLine(ctx, x, y, done, text, color = '#f3e3c0') {
  box(ctx, x, y - 9, 18, 18, done ? '#3f8b59' : '#26343b', done ? '#b8e9a5' : '#8e9a9a');
  if (done) label(ctx, '✓', x + 9, y, 14, '#ffffff', 'center');
  label(ctx, text, x + 27, y, 13, done ? '#a9d8a2' : color);
}

function drawTopBar(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#2c2520');
  g.addColorStop(1, '#1b2830');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.strokeStyle = '#e2a94f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 63); ctx.lineTo(VIEW_W, 63); ctx.stroke();

  label(ctx, 'GOBBLE GONE!', 18, 20, 21, '#ffcf70');
  label(ctx, 'A Thanksgiving escape', 19, 45, 11, '#d9c8a5', 'left', 'normal');

  label(ctx, `STAGE ${game.stageIndex + 1}/3`, 212, 16, 13, '#e7d7b4');
  label(ctx, game.stage.name, 212, 38, 17, '#fff0c8');
  for (let i = 0; i < STAGES.length; i += 1) {
    box(ctx, 312 + i * 27, 22, 22, 20, i < game.stageIndex ? '#4d8752' : i === game.stageIndex ? '#c07b32' : '#334047');
    label(ctx, String(i + 1), 323 + i * 27, 32, 12, '#fff2d2', 'center');
  }


  box(ctx, 410, 7, 330, 50, '#1d2b31');
  label(ctx, 'WIN', 422, 21, 12, '#8fdc95');
  label(ctx, '2 corn, then reach the exit', 458, 21, 12, '#e7d9bb');
  label(ctx, 'LOSE', 422, 44, 12, '#ff8a6b');
  label(ctx, '0 lives or the dinner bell', 458, 44, 12, '#e7d9bb');

  label(ctx, 'SCORE', 760, 17, 11, '#d7c19a');
  label(ctx, String(game.score).padStart(6, '0'), 760, 39, 22, '#ffdc82');
  label(ctx, 'TIME', 875, 17, 11, '#d7c19a');
  const time = Math.ceil(game.remaining);
  label(ctx, `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`,
    875, 39, 22, time < 20 ? '#ff7461' : '#fff0ca');
  label(ctx, 'LIVES', 965, 17, 11, '#d7c19a');
  for (let i = 0; i < RULES.lives; i += 1) {
    label(ctx, i < game.lives ? '♥' : '♡', 967 + i * 18, 40, 21, i < game.lives ? '#f0604b' : '#627078', 'center');
  }
}

function drawObjectivePanel(ctx, game) {
  panel(ctx, 12, 72, 224, 486, 'ESCAPE PLAN');
  label(ctx, `${game.stage.name} · STAGE ${game.stageIndex + 1}`, 26, 112, 15, '#ffd98b');
  meter(ctx, 26, 130, 196, 9, (game.stageIndex + 1) / 3, '#e3a24c');

  label(ctx, 'OBJECTIVES', 26, 160, 12, '#b7c8c6');
  checkLine(ctx, 26, 184, game.collected >= RULES.cornPerStage, `Grab corn ${game.collected}/${RULES.cornPerStage}`);
  const extra = game.stageIndex === 0 ? 'Avoid the farmer\'s sight'
    : game.stageIndex === 1 ? 'Dodge the carving knife' : 'Dodge oven + knives';
  checkLine(ctx, 26, 210, game.stageIndex === 0 ? game.spotted === false && game.collected > 0 : true, extra);
  checkLine(ctx, 26, 236, false, `Reach the ${game.stageIndex === 2 ? 'cat flap' : 'exit'}`);

  const farmer = game.farmer;
  label(ctx, 'FARMER', 26, 278, 12, '#b7c8c6');
  const status = farmer.state === 'CHASE' ? 'CHASING!' : farmer.state === 'LURED' ? 'FOLLOWING CORN'
    : farmer.state === 'SEARCH' ? 'SEARCHING' : farmer.alert > 0.2 ? 'SUSPICIOUS' : 'PATROLLING';
  const statusColor = farmer.state === 'CHASE' ? '#ff7360' : farmer.state === 'PATROL' ? '#9ed4a0' : '#ffd078';
  label(ctx, status, 26, 301, 19, statusColor);
  meter(ctx, 26, 317, 196, 11, farmer.alert, farmer.state === 'CHASE' ? '#e7523d' : '#f0b348');
  label(ctx, 'SIGHT CONE', 26, 340, 11, '#b7c8c6');
  label(ctx, farmer.state === 'CHASE' ? 'LOCKED ON' : farmer.alert > 0.3 ? 'SWEEPING' : 'CLEAR', 222, 340, 11, statusColor, 'right');

  label(ctx, 'DANGERS HERE', 26, 374, 12, '#b7c8c6');
  if (game.stageIndex === 0) {
    label(ctx, '• Farmer with a lantern', 26, 397, 12, '#f0d3a5');
    label(ctx, '• Fences box you in', 26, 418, 12, '#f0d3a5');
    label(ctx, '• Hay bales = hiding spots', 26, 439, 12, '#f0d3a5');
  } else if (game.stageIndex === 1) {
    label(ctx, '• Swinging carving knife', 26, 397, 12, '#f0d3a5');
    label(ctx, '• Farmer searches longer', 26, 418, 12, '#f0d3a5');
    label(ctx, '• Hay bales still hide you', 26, 439, 12, '#f0d3a5');
  } else {
    label(ctx, '• Blazing oven mouth', 26, 397, 12, '#ffad74');
    label(ctx, '• Two carving knives', 26, 418, 12, '#ffad74');
    label(ctx, '• Farmer never gives up', 26, 439, 12, '#ffad74');
  }

  box(ctx, 24, 466, 200, 72, '#1a252b');
  label(ctx, 'TURKEY TACTICS', 34, 482, 11, '#d9aa5f');
  label(ctx, 'Hide in hay to break sight.', 34, 503, 11, '#e6d9bd');
  label(ctx, 'Toss corn to pull him away.', 34, 522, 11, '#e6d9bd');
}

function drawStatusPanel(ctx, game) {
  panel(ctx, 788, 72, 224, 486, 'RUN STATUS');
  label(ctx, 'SCORE', 804, 106, 12, '#b7c8c6');
  label(ctx, String(game.score).padStart(6, '0'), 804, 132, 29, '#ffe08a');
  label(ctx, `BEST ${String(game.best).padStart(6, '0')}`, 1002, 106, 11, '#cbb895', 'right');

  box(ctx, 802, 154, 196, 52, '#1a252b');
  label(ctx, 'COMBO', 814, 170, 11, '#b7c8c6');
  label(ctx, `x${game.combo}`, 814, 193, 23, '#ffb45e');
  label(ctx, game.comboTime > 0 ? 'KEEP IT GOING' : 'COLLECT TO BUILD', 986, 191, 10, '#d3c2a0', 'right');

  label(ctx, 'DISTANCE', 804, 228, 11, '#b7c8c6');
  label(ctx, `${Math.floor(game.distance / 10)} m`, 1002, 228, 11, '#e8d5ae', 'right');
  meter(ctx, 804, 242, 196, 10, game.stageIndex / 3 + (game.collected / RULES.cornPerStage) / 3, '#69a95c');
  label(ctx, 'STAMINA', 804, 270, 11, '#b7c8c6');
  meter(ctx, 804, 284, 196, 10, game.stamina / RULES.staminaMax, '#5cc2c4');

  label(ctx, 'HAZARDS', 804, 316, 12, '#b7c8c6');
  const hazards = [
    ['FARMER', game.farmer.state === 'CHASE' ? 'CHASING' : game.farmer.state === 'PATROL' ? 'PATROL' : 'SEARCH', game.farmer.state === 'CHASE' ? '#ff7561' : '#ffcf7b'],
    ['KNIFE', game.stage.knives.length ? `${game.stage.knives.length} SWINGING` : 'AHEAD', game.stage.knives.length ? '#ff7561' : '#b7c8c6'],
    ['OVEN', game.stage.oven ? 'SCORCHING' : 'AHEAD', game.stage.oven ? '#ff7561' : '#b7c8c6'],
  ];
  hazards.forEach(([name, status, color], i) => {
    box(ctx, 804, 330 + i * 26, 196, 22, '#1a252b');
    label(ctx, name, 813, 341 + i * 26, 11, '#e6d9bd');
    label(ctx, status, 991, 341 + i * 26, 11, color, 'right');
  });

  label(ctx, 'CONTROLS', 804, 428, 12, '#b7c8c6');
  const controls = [
    'WASD / ARROWS   move',
    'SPACE   sprint (stamina)',
    'SHIFT / H   hide in hay',
    'E / CLICK   toss corn lure',
    'P pause   ·   M sound',
  ];
  controls.forEach((line, i) => label(ctx, line, 804, 450 + i * 19, 11, '#e2d3b3', 'left', 'normal'));
}

function drawArena(ctx, game) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  ctx.clip();
  ctx.translate(ARENA.x, ARENA.y);
  const shakeX = game.shake > 0 ? (Math.random() - 0.5) * game.shake : 0;
  const shakeY = game.shake > 0 ? (Math.random() - 0.5) * game.shake : 0;
  ctx.translate(shakeX, shakeY);

  drawGround(ctx, game.stage, game.time);
  if (game.stageIndex === 0) drawFence(ctx);

  for (const [bx, by] of game.stage.bales) drawHayBale(ctx, bx, by, game.time);
  if (game.stage.oven) drawOven(ctx, game.stage.oven, game.time);
  drawExit(ctx, game.stage.exit, exitIsOpen(game), game.stage.name, game.time);
  for (const kernel of game.corn) if (!kernel.taken) drawCorn(ctx, kernel.x, kernel.y, game.time);

  for (const decoy of game.decoys) {
    drawCorn(ctx, decoy.x, decoy.y, game.time);
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#ffe6a0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(decoy.x, decoy.y, 20 + (3.5 - decoy.life) * 8, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // The farmer's lantern beam: players can read danger without guessing.
  const farmer = game.farmer;
  const heading = Math.atan2(farmer.facing.y, farmer.facing.x);
  const range = RULES.visionRange;
  const beam = ctx.createRadialGradient(farmer.x, farmer.y, 8, farmer.x, farmer.y, range);
  const chasing = farmer.state === 'CHASE';
  beam.addColorStop(0, chasing ? '#ff5b3c88' : '#ffe39a66');
  beam.addColorStop(1, '#ffffff00');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(farmer.x, farmer.y);
  ctx.arc(farmer.x, farmer.y, range, heading - RULES.visionAngle, heading + RULES.visionAngle);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = chasing ? '#ff6e52aa' : '#ffe2a377';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  ctx.scale(1.35, 1.35);
  ctx.translate(-farmer.x, -farmer.y);
  drawFarmer(ctx, farmer, game.time);
  ctx.restore();
  if (farmer.bubble > 0) drawSpeech(ctx, farmer.x, farmer.y - 78, chasing ? 'GOBBLE!' : 'Huh?');
  for (const knife of game.stage.knives) drawKnife(ctx, knife, game.time);
  ctx.save();
  ctx.translate(game.turkey.x, game.turkey.y);
  ctx.scale(1.5, 1.5);
  ctx.translate(-game.turkey.x, -game.turkey.y);
  drawTurkey(ctx, game.turkey, game.time);
  ctx.restore();

  for (const p of game.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of game.floats) {
    ctx.globalAlpha = Math.min(1, f.life);
    label(ctx, f.text, f.x, f.y, 16, f.color, 'center');
  }
  ctx.globalAlpha = 1;

  if (game.banner.life > 0) {
    const alpha = Math.min(1, game.banner.life * 2);
    ctx.globalAlpha = alpha;
    box(ctx, ARENA.w / 2 - 140, 28, 280, 60, '#201a1add', '#ffd17b');
    label(ctx, game.banner.text, ARENA.w / 2, 48, 27, '#ffd985', 'center');
    label(ctx, game.banner.detail, ARENA.w / 2, 72, 12, '#f3e2c4', 'center');
    ctx.globalAlpha = 1;
  }
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255,80,50,${game.flash * 0.5})`;
    ctx.fillRect(0, 0, ARENA.w, ARENA.h);
  }
  ctx.restore();
  ctx.strokeStyle = '#e2a94f';
  ctx.lineWidth = 3;
  ctx.strokeRect(ARENA.x - 1, ARENA.y - 1, ARENA.w + 2, ARENA.h + 2);
}

function abilitySlot(ctx, x, key, name, detail, active) {
  box(ctx, x, 573, 234, 57, active ? '#52402a' : '#202b31');
  label(ctx, key, x + 29, 601, 19, '#ffd17f', 'center');
  label(ctx, name, x + 56, 591, 14, '#f7e6c5');
  label(ctx, detail, x + 56, 611, 11, '#c8b99a', 'left', 'normal');
}

function drawBottomBar(ctx, game) {
  ctx.fillStyle = '#1b252a';
  ctx.fillRect(0, 566, VIEW_W, 74);
  ctx.strokeStyle = '#e2a94f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 566); ctx.lineTo(VIEW_W, 566); ctx.stroke();
  abilitySlot(ctx, 12, '1', 'SPRINT', 'SPACE · drains stamina', game.stamina < RULES.staminaMax);
  abilitySlot(ctx, 256, '2', 'HIDE', 'SHIFT by hay bales', game.turkey.hidden);
  abilitySlot(ctx, 500, '3', 'CORN TOSS', `E / CLICK · ${game.decoyCharges} left`, game.decoyCharges > 0);
  box(ctx, 748, 573, 264, 57, '#1a252b');
  label(ctx, 'NOW:', 762, 590, 11, '#d9aa5f');
  label(ctx, game.stage.goal, 762, 610, 13, '#f7e6c5');
  label(ctx, exitIsOpen(game) ? 'EXIT OPEN' : 'LOCKED', 997, 590, 11, exitIsOpen(game) ? '#8fdc95' : '#ff9a73', 'right');
}

function drawButton(ctx, rect, text, hovered) {
  rounded(ctx, rect.x + 3, rect.y + 4, rect.w, rect.h, 12);
  ctx.fillStyle = '#00000066'; ctx.fill();
  rounded(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = hovered ? '#ffd27e' : '#e7a447';
  ctx.fill();
  ctx.strokeStyle = '#fff0c5'; ctx.lineWidth = 3; ctx.stroke();
  label(ctx, text, rect.x + rect.w / 2, rect.y + rect.h / 2, 21, '#362615', 'center');
}

function drawBackdrop(ctx, time, warm) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (warm) {
    g.addColorStop(0, '#f0b869'); g.addColorStop(0.55, '#b56a3b'); g.addColorStop(1, '#4b3529');
  } else {
    g.addColorStop(0, '#1c2b34'); g.addColorStop(0.6, '#3e2b28'); g.addColorStop(1, '#1b1a18');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.globalAlpha = warm ? 0.35 : 0.22;
  for (let i = 0; i < 16; i += 1) {
    const x = (i * 83 + 40) % VIEW_W;
    const y = 200 + ((i * 47) % 360);
    drawStars(ctx, x, y, 5, warm ? '#ffe9b0' : '#f6c477');
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = warm ? '#3b2c2566' : '#0d1318aa';
  for (let i = 0; i < 7; i += 1) {
    const x = i * 160 - 30;
    ctx.fillRect(x, 390, 120, 250);
    ctx.beginPath(); ctx.moveTo(x - 12, 390); ctx.lineTo(x + 60, 330); ctx.lineTo(x + 132, 390); ctx.closePath(); ctx.fill();
  }
}

export function drawTitleScreen(ctx, game, mouse) {
  drawBackdrop(ctx, game.time, false);
  ctx.save();
  ctx.translate(310, 390);
  ctx.scale(3.1, 3.1);
  drawTurkey(ctx, { x: 0, y: 0, facing: { x: 1, y: -0.2 }, hidden: false, invulnerable: 0, moving: false }, game.time);
  ctx.restore();
  ctx.save();
  ctx.translate(772, 405);
  ctx.scale(2.7, 2.7);
  drawFarmer(ctx, { x: 0, y: 0, facing: { x: -1, y: 0 }, state: 'PATROL' }, game.time);
  ctx.restore();
  ctx.save(); ctx.translate(864, 540); ctx.scale(0.9, 0.9); drawOven(ctx, { x: 0, y: 0, w: 170, h: 100 }, game.time); ctx.restore();
  ctx.save(); ctx.translate(90, 40); ctx.scale(0.75, 0.75); drawKnife(ctx, { anchorX: 260, anchorY: 0, length: 190, speed: 1.4, phase: 0.5 }, game.time); ctx.restore();

  panel(ctx, 232, 52, 560, 148, 'THANKSGIVING IS AT SUNDOWN');
  ctx.font = 'bold 54px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#3b1d16';
  ctx.strokeText('GOBBLE GONE!', 512, 118);
  ctx.fillStyle = '#ffd27d';
  ctx.fillText('GOBBLE GONE!', 512, 118);
  label(ctx, 'Farmyard → Barn → Kitchen → Freedom', 512, 160, 17, '#f7e3bb', 'center');
  label(ctx, 'One turkey. One farmer. One very hot oven.', 512, 184, 13, '#d8c5a5', 'center');

  drawButton(ctx, BUTTONS.start, 'START ESCAPE', mouse.sx >= BUTTONS.start.x && mouse.sx <= BUTTONS.start.x + BUTTONS.start.w && mouse.sy >= BUTTONS.start.y && mouse.sy <= BUTTONS.start.y + BUTTONS.start.h);
  panel(ctx, 150, 494, 724, 112, 'HOW TO ESCAPE');
  label(ctx, 'WASD / arrows to run  ·  SPACE to sprint  ·  SHIFT beside hay to hide', 512, 528, 15, '#f7e3bb', 'center');
  label(ctx, 'E or click to toss a corn decoy  ·  grab 2 corn per stage, then find the exit', 512, 556, 14, '#e8d3ad', 'center');
  label(ctx, 'Dodge the carving knife and the oven. Three lives. Beat the dinner bell.', 512, 584, 13, '#cdb992', 'center');
}

export function drawEndScreen(ctx, game, mouse) {
  const win = game.result === 'win';
  drawBackdrop(ctx, game.time, win);
  ctx.save();
  ctx.translate(win ? 165 : 862, 432);
  ctx.scale(2.8, 2.8);
  if (win) drawTurkey(ctx, { x: 0, y: 0, facing: { x: 1, y: -0.1 }, hidden: false, invulnerable: 0, moving: false }, game.time);
  else drawFarmer(ctx, { x: 0, y: 0, facing: { x: -1, y: 0 }, state: 'CHASE' }, game.time);
  ctx.restore();

  panel(ctx, 300, 56, 660, 266, win ? 'THE GREAT ESCAPE' : 'CAUGHT');
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 9;
  ctx.strokeStyle = win ? '#3b2416' : '#261416';
  ctx.strokeText(win ? 'ESCAPED!' : 'DINNER!', 632, 142);
  ctx.fillStyle = win ? '#ffdb83' : '#ff8f6d';
  ctx.fillText(win ? 'ESCAPED!' : 'DINNER!', 632, 142);
  label(ctx, game.outcome, 632, 184, 16, '#f5e4c2', 'center');
  label(ctx, win ? 'Dinner is cancelled. The turkey is a legend.' : 'The farmer wins this round. Try a different route.', 632, 216, 14, '#d9c5a5', 'center');
  label(ctx, `SCORE ${game.score}   ·   ${Math.floor(game.distance / 10)} m   ·   ${Math.ceil(game.remaining)}s left`, 632, 256, 15, '#ffe0a0', 'center');
  label(ctx, `BEST ${game.best}`, 632, 286, 13, '#d3be99', 'center');

  drawButton(ctx, BUTTONS.restart, 'PLAY AGAIN', mouse.sx >= BUTTONS.restart.x && mouse.sx <= BUTTONS.restart.x + BUTTONS.restart.w && mouse.sy >= BUTTONS.restart.y && mouse.sy <= BUTTONS.restart.y + BUTTONS.restart.h);
  label(ctx, 'or press ENTER / R', 512, 536, 14, '#e6d1ac', 'center');
}

export function drawGame(ctx, game, mouse) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (game.screen === 'title') {
    drawTitleScreen(ctx, game, mouse);
    return;
  }
  if (game.screen === 'win' || game.screen === 'lose') {
    drawEndScreen(ctx, game, mouse);
    return;
  }
  drawTopBar(ctx, game);
  drawObjectivePanel(ctx, game);
  drawArena(ctx, game);
  drawStatusPanel(ctx, game);
  drawBottomBar(ctx, game);
}
