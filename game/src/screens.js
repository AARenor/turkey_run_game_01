// Title and end screens: illustrated menu, route map, control legend and the
// caught / escaped results with a restart button.

import { VIEW_H, VIEW_W } from './config.js';
import { drawFarmer, drawSpeech, drawStars, drawTurkey, label, panel, rounded } from './art.js';
import { drawCorn, drawKnife, drawOven } from './props.js';

export const BUTTONS = {
  start: { x: 392, y: 434, w: 240, h: 54 },
  restart: { x: 392, y: 470, w: 240, h: 54 },
};

function drawBackdrop(ctx, time, warm) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (warm) {
    g.addColorStop(0, '#f2bc72'); g.addColorStop(0.55, '#bc7441'); g.addColorStop(1, '#4a3025');
  } else {
    g.addColorStop(0, '#1c2b34'); g.addColorStop(0.62, '#47302a'); g.addColorStop(1, '#171717');
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.globalAlpha = warm ? 0.4 : 0.24;
  for (let i = 0; i < 18; i += 1) {
    drawStars(ctx, (i * 83 + 40) % VIEW_W, 180 + ((i * 47) % 380), 5, warm ? '#ffe9b0' : '#f6c477');
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = warm ? '#3b2c2566' : '#0d1318aa';
  for (let i = 0; i < 7; i += 1) {
    const x = i * 160 - 30;
    ctx.fillRect(x, 392, 120, 250);
    ctx.beginPath(); ctx.moveTo(x - 12, 392); ctx.lineTo(x + 60, 332); ctx.lineTo(x + 132, 392); ctx.closePath(); ctx.fill();
  }
}

function drawButton(ctx, rect, text, hovered) {
  rounded(ctx, rect.x + 3, rect.y + 5, rect.w, rect.h, 12);
  ctx.fillStyle = '#00000077'; ctx.fill();
  rounded(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = hovered ? '#ffd782' : '#e7a447';
  ctx.fill();
  ctx.strokeStyle = '#fff0c5'; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#362615'; ctx.fillText(text, rect.x + rect.w / 2, rect.y + rect.h / 2);
}

function drawRoute(ctx, time) {
  const y = 326;
  ctx.strokeStyle = '#e8bf7a88'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.moveTo(196, y); ctx.lineTo(828, y); ctx.stroke();
  ctx.setLineDash([]);
  const stops = [
    { x: 214, text: 'FARMYARD' },
    { x: 510, text: 'BARN' },
    { x: 806, text: 'KITCHEN' },
  ];
  stops.forEach((stop, i) => {
    ctx.fillStyle = '#26343a';
    ctx.beginPath(); ctx.arc(stop.x, y, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f0b348'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffd985';
    ctx.beginPath(); ctx.arc(stop.x, y, 6 + Math.sin(time * 3 + i) * 1.2, 0, Math.PI * 2); ctx.fill();
    label(ctx, stop.text, stop.x, y + 31, 11, '#f3dfb8', 'center');
  });
}

export function drawTitleScreen(ctx, game, mouse) {
  drawBackdrop(ctx, game.time, false);

  // A big character vignette: turkey left, farmer right, kitchen dangers below.
  ctx.save(); ctx.translate(136, 388); ctx.scale(3.1, 3.1);
  drawTurkey(ctx, { x: 0, y: 0, facing: { x: 1, y: -0.2 }, hidden: false, invulnerable: 0, moving: false }, game.time);
  ctx.restore();
  ctx.save(); ctx.translate(882, 388); ctx.scale(2.8, 2.8);
  drawFarmer(ctx, { x: 0, y: 0, facing: { x: -1, y: 0 }, state: 'CHASE' }, game.time);
  ctx.restore();
  drawSpeech(ctx, 872, 296, 'GOBBLE!');
  ctx.save(); ctx.translate(716, 548); ctx.scale(0.8, 0.8);
  drawOven(ctx, { x: 0, y: 0, w: 174, h: 104 }, game.time);
  ctx.restore();
  ctx.save(); ctx.translate(40, 36); ctx.scale(0.72, 0.72);
  drawKnife(ctx, { anchorX: 250, anchorY: 0, length: 188, speed: 1.4, phase: 0.5 }, game.time);
  ctx.restore();
  ctx.save(); ctx.translate(260, 528); ctx.scale(1.3, 1.3);
  drawCorn(ctx, 0, 0, game.time);
  ctx.restore();

  panel(ctx, 218, 36, 588, 170, 'THANKSGIVING IS AT SUNDOWN');
  ctx.font = 'bold 58px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = '#371d14';
  ctx.strokeText('TURKEY TROT', 512, 110);
  ctx.fillStyle = '#ffd27d'; ctx.fillText('TURKEY TROT', 512, 110);
  label(ctx, 'B R E A K O U T', 512, 160, 19, '#f2a45a', 'center');
  label(ctx, 'Farmyard  →  Barn  →  Kitchen  →  Freedom', 512, 189, 15, '#f7e3bb', 'center');

  drawRoute(ctx, game.time);
  drawButton(ctx, BUTTONS.start, 'START ESCAPE',
    mouse.sx >= BUTTONS.start.x && mouse.sx <= BUTTONS.start.x + BUTTONS.start.w
    && mouse.sy >= BUTTONS.start.y && mouse.sy <= BUTTONS.start.y + BUTTONS.start.h);
  label(ctx, 'or press ENTER / SPACE', 512, 503, 12, '#e6d1ac', 'center');

  panel(ctx, 142, 520, 740, 100, 'HOW TO ESCAPE');
  label(ctx, 'WASD / arrows run  ·  SPACE sprint  ·  SHIFT beside hay to hide', 512, 549, 15, '#f7e3bb', 'center');
  label(ctx, 'E or click tosses a corn decoy  ·  grab 2 corn per stage, then find the exit', 512, 577, 14, '#e8d3ad', 'center');
  label(ctx, 'Dodge the carving knife and blazing oven. Three lives. Beat the dinner bell.', 512, 605, 13, '#cdb992', 'center');
}

export function drawEndScreen(ctx, game, mouse) {
  const win = game.result === 'win';
  drawBackdrop(ctx, game.time, win);
  ctx.save();
  ctx.translate(win ? 148 : 870, 420);
  ctx.scale(2.9, 2.9);
  if (win) drawTurkey(ctx, { x: 0, y: 0, facing: { x: 1, y: -0.1 }, hidden: false, invulnerable: 0, moving: false }, game.time);
  else drawFarmer(ctx, { x: 0, y: 0, facing: { x: -1, y: 0 }, state: 'CHASE' }, game.time);
  ctx.restore();

  panel(ctx, 292, 42, 700, 296, win ? 'THE GREAT ESCAPE' : 'DINNER IS SERVED');
  ctx.font = 'bold 63px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 9;
  ctx.strokeStyle = win ? '#3b2416' : '#261416';
  ctx.strokeText(win ? 'ESCAPED!' : 'CAUGHT!', 642, 122);
  ctx.fillStyle = win ? '#ffdb83' : '#ff8f6d';
  ctx.fillText(win ? 'ESCAPED!' : 'CAUGHT!', 642, 122);
  label(ctx, game.outcome, 642, 176, 16, '#f5e4c2', 'center');
  label(ctx, win ? 'Dinner is cancelled. The turkey is a legend.'
    : 'The farmer corners the turkey. Try another route.', 642, 210, 14, '#d9c5a5', 'center');

  const stats = [
    ['SCORE', String(game.score)],
    ['DISTANCE', `${Math.floor(game.distance / 10)} m`],
    ['TIME LEFT', `${Math.ceil(game.remaining)} s`],
    ['BEST', String(game.best)],
  ];
  stats.forEach(([name, value], i) => {
    const x = 320 + i * 166;
    rounded(ctx, x, 244, 154, 70, 8);
    ctx.fillStyle = '#18242a'; ctx.fill();
    ctx.strokeStyle = '#c69750'; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, name, x + 77, 263, 10, '#b7c8c6', 'center');
    label(ctx, value, x + 77, 288, 18, '#ffe0a0', 'center');
  });

  drawButton(ctx, BUTTONS.restart, 'PLAY AGAIN',
    mouse.sx >= BUTTONS.restart.x && mouse.sx <= BUTTONS.restart.x + BUTTONS.restart.w
    && mouse.sy >= BUTTONS.restart.y && mouse.sy <= BUTTONS.restart.y + BUTTONS.restart.h);
  label(ctx, 'or press ENTER / R', 512, 552, 14, '#e6d1ac', 'center');
  panel(ctx, 236, 570, 552, 54, 'TIP');
  label(ctx, 'Toss corn to pull the farmer away, then sprint for the exit.', 512, 598, 14, '#f3e0b9', 'center');
}
