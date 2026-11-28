// In-play interface: the top HUD, objective and status side panels, ability
// bar, and the clipped playfield that holds the turkey, farmer and hazards.

import { ARENA, RULES, SIDE, STAGES, VIEW_H, VIEW_W } from './config.js';
import { drawFarmer, drawSpeech, drawTurkey, label, meter, panel, rounded } from './art.js';
import { drawCorn, drawExit, drawHayBale, drawKnife, drawOven, knifePoint } from './props.js';
import { drawGround } from './scenery.js';
import { exitIsOpen } from './world.js';

function box(ctx, x, y, w, h, fill, stroke = '#e9b45c') {
  rounded(ctx, x, y, w, h, 7);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
}

function checkLine(ctx, x, y, done, text, color = '#f3e3c0') {
  box(ctx, x, y - 9, 18, 18, done ? '#3f8b59' : '#26343b', done ? '#b8e9a5' : '#8e9a9a');
  if (done) label(ctx, '✓', x + 9, y, 14, '#ffffff', 'center');
  label(ctx, text, x + 27, y, 12, done ? '#a9d8a2' : color);
}

export function drawTopBar(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#2c2621'); g.addColorStop(1, '#1a2932');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.strokeStyle = '#e2a94f'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 63); ctx.lineTo(VIEW_W, 63); ctx.stroke();

  label(ctx, 'TURKEY TROT', 18, 20, 22, '#ffcf70');
  label(ctx, 'Thanksgiving breakout', 19, 45, 11, '#d9c8a5', 'left', 'normal');

  label(ctx, `STAGE ${game.stageIndex + 1}/3`, 206, 16, 12, '#e7d7b4');
  label(ctx, game.stage.name, 206, 39, 17, '#fff0c8');
  STAGES.forEach((stage, i) => {
    const x = 326 + i * 28;
    box(ctx, x, 20, 23, 22, i < game.stageIndex ? '#4d8752' : i === game.stageIndex ? '#c07b32' : '#334047');
    label(ctx, String(i + 1), x + 11.5, 31, 12, '#fff2d2', 'center');
    if (i < 2) label(ctx, '›', x + 26, 31, 14, '#d6a35e', 'center');
  });
  box(ctx, 430, 7, 230, 50, '#1d2b31');
  label(ctx, 'WIN', 442, 22, 11, '#8fdc95');
  label(ctx, '2 corn, then the exit', 480, 22, 11, '#e7d9bb');
  label(ctx, 'LOSE', 442, 45, 11, '#ff8a6b');
  label(ctx, '0 lives or dinner bell', 480, 45, 11, '#e7d9bb');

  label(ctx, 'SCORE', 682, 17, 11, '#d7c19a');
  label(ctx, String(game.score).padStart(6, '0'), 682, 40, 23, '#ffdc82');
  label(ctx, 'BELL', 802, 17, 11, '#d7c19a');
  const time = Math.ceil(game.remaining);
  label(ctx, `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`,
    802, 39, 22, time < 20 ? '#ff7461' : '#fff0ca');
  meter(ctx, 802, 54, 108, 5, game.remaining / RULES.totalTime, time < 20 ? '#e2523d' : '#e3a24c');
  label(ctx, 'LIVES', 940, 17, 11, '#d7c19a');
  for (let i = 0; i < RULES.lives; i += 1) {
    label(ctx, i < game.lives ? '♥' : '♡', 950 + i * 24, 40, 23, i < game.lives ? '#f0604b' : '#627078', 'center');
  }
}

function drawFarmerRadar(ctx, farmer, game) {
  box(ctx, 24, 348, 160, 106, '#162127');
  label(ctx, 'FARMER RADAR', 34, 363, 10, '#d9aa5f');
  ctx.strokeStyle = '#3d5a5f'; ctx.lineWidth = 1;
  ctx.strokeRect(34, 374, 140, 72);
  for (let xx = 34 + 35; xx < 174; xx += 35) {
    ctx.beginPath(); ctx.moveTo(xx, 374); ctx.lineTo(xx, 446); ctx.stroke();
  }
  for (let yy = 374 + 24; yy < 446; yy += 24) {
    ctx.beginPath(); ctx.moveTo(34, yy); ctx.lineTo(174, yy); ctx.stroke();
  }
  const px = 34 + (farmer.x / ARENA.w) * 140;
  const py = 374 + (farmer.y / ARENA.h) * 72;
  ctx.fillStyle = farmer.state === 'CHASE' ? '#ff6a4d' : '#ffd078';
  ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
  const tx = 34 + (game.turkey.x / ARENA.w) * 140;
  const ty = 374 + (game.turkey.y / ARENA.h) * 72;
  ctx.fillStyle = '#8be0a8';
  ctx.beginPath(); ctx.arc(tx, ty, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawObjectivePanel(ctx, game) {
  panel(ctx, SIDE.left, 72, SIDE.leftW, 486, 'ESCAPE PLAN');
  label(ctx, `${game.stage.name} · ${game.stageIndex + 1}/3`, 26, 112, 14, '#ffd98b');
  meter(ctx, 26, 130, 156, 9, (game.stageIndex + 1) / 3, '#e3a24c');

  label(ctx, 'OBJECTIVES', 26, 157, 12, '#b7c8c6');
  checkLine(ctx, 26, 181, game.collected >= RULES.cornPerStage, `Corn ${game.collected}/${RULES.cornPerStage}`);
  const second = game.stageIndex === 0 ? 'Slip past the farmer'
    : game.stageIndex === 1 ? 'Dodge the carving knife' : 'Dodge oven + knives';
  checkLine(ctx, 26, 206, game.stageIndex === 0 ? game.spotted === false && game.collected > 0 : true, second);
  checkLine(ctx, 26, 231, false, `Reach the ${game.stageIndex === 2 ? 'cat flap' : 'exit'}`);

  const farmer = game.farmer;
  label(ctx, 'FARMER', 26, 268, 12, '#b7c8c6');
  const status = farmer.state === 'CHASE' ? 'CHASING!' : farmer.state === 'LURED' ? 'FOLLOWING CORN'
    : farmer.state === 'SEARCH' ? 'SEARCHING' : farmer.alert > 0.2 ? 'SUSPICIOUS' : 'PATROLLING';
  const statusColor = farmer.state === 'CHASE' ? '#ff7360' : farmer.state === 'PATROL' ? '#9ed4a0' : '#ffd078';
  label(ctx, status, 26, 291, 18, statusColor);
  meter(ctx, 26, 307, 156, 11, farmer.alert, farmer.state === 'CHASE' ? '#e7523d' : '#f0b348');
  label(ctx, 'SIGHT', 26, 332, 11, '#b7c8c6');
  label(ctx, farmer.state === 'CHASE' ? 'LOCKED ON' : farmer.alert > 0.3 ? 'SWEEPING' : 'CLEAR',
    182, 332, 10, statusColor, 'right');
  drawFarmerRadar(ctx, farmer, game);

  label(ctx, 'DANGERS HERE', 26, 470, 12, '#b7c8c6');
  const lines = game.stageIndex === 0
    ? ['• Farmer + lantern', '• Fenced farmyard', '• Hay = hiding spots']
    : game.stageIndex === 1
      ? ['• Swinging knife', '• Longer search', '• Hay still hides']
      : ['• Blazing oven', '• Two knives', '• Relentless farmer'];
  lines.forEach((line, i) => label(ctx, line, 26, 490 + i * 18, 10, i === 2 && game.stageIndex === 2 ? '#ffad74' : '#f0d3a5', 'left', 'normal'));
}

export function drawStatusPanel(ctx, game) {
  panel(ctx, SIDE.right, 72, SIDE.rightW, 486, 'RUN STATUS');
  label(ctx, 'SCORE', 844, 106, 12, '#b7c8c6');
  label(ctx, String(game.score).padStart(6, '0'), 844, 132, 28, '#ffe08a');
  label(ctx, `BEST ${String(game.best).padStart(6, '0')}`, 996, 106, 10, '#cbb895', 'right');

  box(ctx, 842, 154, 156, 52, '#1a252b');
  label(ctx, 'COMBO', 854, 170, 11, '#b7c8c6');
  label(ctx, `x${game.combo}`, 854, 193, 23, '#ffb45e');
  label(ctx, game.comboTime > 0 ? 'KEEP IT GOING' : 'COLLECT TO BUILD', 986, 191, 9, '#d3c2a0', 'right');

  label(ctx, 'DISTANCE', 844, 228, 11, '#b7c8c6');
  label(ctx, `${Math.floor(game.distance / 10)} m`, 996, 228, 11, '#e8d5ae', 'right');
  meter(ctx, 844, 242, 156, 10, game.stageIndex / 3 + (game.collected / RULES.cornPerStage) / 3, '#69a95c');
  label(ctx, 'STAMINA', 844, 270, 11, '#b7c8c6');
  meter(ctx, 844, 284, 156, 10, game.stamina / RULES.staminaMax, '#5cc2c4');

  label(ctx, 'HAZARDS', 844, 316, 12, '#b7c8c6');
  const hazards = [
    ['FARMER', game.farmer.state === 'CHASE' ? 'CHASING' : game.farmer.state === 'PATROL' ? 'PATROL' : 'SEARCH', game.farmer.state === 'CHASE' ? '#ff7561' : '#ffcf7b'],
    ['KNIFE', game.stage.knives.length ? `${game.stage.knives.length} SWINGING` : 'AHEAD', game.stage.knives.length ? '#ff7561' : '#b7c8c6'],
    ['OVEN', game.stage.oven ? 'SCORCHING' : 'AHEAD', game.stage.oven ? '#ff7561' : '#b7c8c6'],
  ];
  hazards.forEach(([name, status, color], i) => {
    box(ctx, 844, 330 + i * 26, 156, 22, '#1a252b');
    label(ctx, name, 853, 341 + i * 26, 10, '#e6d9bd');
    label(ctx, status, 991, 341 + i * 26, 10, color, 'right');
  });

  label(ctx, 'CONTROLS', 844, 428, 12, '#b7c8c6');
  const controls = [
    'WASD / ARROWS  move',
    'SPACE  sprint',
    'SHIFT / H  hide in hay',
    'E / CLICK  corn lure',
    'P pause · M sound',
  ];
  controls.forEach((line, i) => label(ctx, line, 844, 450 + i * 19, 10, '#e2d3b3', 'left', 'normal'));
}

export function drawPlayfield(ctx, game) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  ctx.clip();
  ctx.translate(ARENA.x, ARENA.y);
  const shakeX = game.shake > 0 ? (Math.random() - 0.5) * game.shake : 0;
  const shakeY = game.shake > 0 ? (Math.random() - 0.5) * game.shake : 0;
  ctx.translate(shakeX, shakeY);

  drawGround(ctx, game.stage, game.time);
  for (const [bx, by] of game.stage.bales) drawHayBale(ctx, bx, by, game.time);
  if (game.stage.oven) drawOven(ctx, game.stage.oven, game.time);
  drawExit(ctx, game.stage.exit, exitIsOpen(game), game.stage.name, game.time);
  for (const kernel of game.corn) if (!kernel.taken) drawCorn(ctx, kernel.x, kernel.y, game.time);
  for (const decoy of game.decoys) {
    drawCorn(ctx, decoy.x, decoy.y, game.time);
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#ffe6a0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(decoy.x, decoy.y, 20 + (3.5 - decoy.life) * 8, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const farmer = game.farmer;
  const heading = Math.atan2(farmer.facing.y, farmer.facing.x);
  const chasing = farmer.state === 'CHASE';
  const beam = ctx.createRadialGradient(farmer.x, farmer.y, 8, farmer.x, farmer.y, RULES.visionRange);
  beam.addColorStop(0, chasing ? '#ff5b3c99' : '#ffe39a66');
  beam.addColorStop(1, '#ffffff00');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(farmer.x, farmer.y);
  ctx.arc(farmer.x, farmer.y, RULES.visionRange, heading - RULES.visionAngle, heading + RULES.visionAngle);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = chasing ? '#ff6e52cc' : '#ffe2a377';
  ctx.lineWidth = 2; ctx.stroke();

  ctx.save();
  ctx.translate(farmer.x, farmer.y); ctx.scale(1.35, 1.35); ctx.translate(-farmer.x, -farmer.y);
  drawFarmer(ctx, farmer, game.time);
  ctx.restore();
  if (farmer.bubble > 0) drawSpeech(ctx, farmer.x, farmer.y - 84, chasing ? 'GOBBLE!' : 'Huh?');

  for (const knife of game.stage.knives) drawKnife(ctx, knife, game.time);
  ctx.save();
  ctx.translate(game.turkey.x, game.turkey.y); ctx.scale(1.75, 1.75); ctx.translate(-game.turkey.x, -game.turkey.y);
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
    ctx.globalAlpha = Math.min(1, game.banner.life * 2);
    box(ctx, ARENA.w / 2 - 150, 28, 300, 62, '#201a1add', '#ffd17b');
    label(ctx, game.banner.text, ARENA.w / 2, 49, 27, '#ffd985', 'center');
    label(ctx, game.banner.detail, ARENA.w / 2, 73, 12, '#f3e2c4', 'center');
    ctx.globalAlpha = 1;
  }
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255,80,50,${game.flash * 0.5})`;
    ctx.fillRect(0, 0, ARENA.w, ARENA.h);
  }
  ctx.restore();
  ctx.strokeStyle = '#e2a94f'; ctx.lineWidth = 3;
  ctx.strokeRect(ARENA.x - 1, ARENA.y - 1, ARENA.w + 2, ARENA.h + 2);
}

function abilitySlot(ctx, x, key, name, detail, active) {
  box(ctx, x, 573, 234, 57, active ? '#52402a' : '#202b31');
  label(ctx, key, x + 29, 601, 19, '#ffd17f', 'center');
  label(ctx, name, x + 56, 591, 14, '#f7e6c5');
  label(ctx, detail, x + 56, 611, 11, '#c8b99a', 'left', 'normal');
}

export function drawBottomBar(ctx, game) {
  ctx.fillStyle = '#1b252a'; ctx.fillRect(0, 566, VIEW_W, 74);
  ctx.strokeStyle = '#e2a94f'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 566); ctx.lineTo(VIEW_W, 566); ctx.stroke();
  abilitySlot(ctx, 12, '1', 'SPRINT', 'SPACE · drains stamina', game.stamina < RULES.staminaMax);
  abilitySlot(ctx, 256, '2', 'HIDE', 'SHIFT by hay bales', game.turkey.hidden);
  abilitySlot(ctx, 500, '3', 'CORN TOSS', `E / CLICK · ${game.decoyCharges} left`, game.decoyCharges > 0);
  box(ctx, 748, 573, 264, 57, '#1a252b');
  label(ctx, 'NOW:', 762, 590, 11, '#d9aa5f');
  label(ctx, game.stage.goal, 762, 610, 13, '#f7e6c5');
  label(ctx, exitIsOpen(game) ? 'EXIT OPEN' : 'LOCKED', 997, 590, 11,
    exitIsOpen(game) ? '#8fdc95' : '#ff9a73', 'right');
}
