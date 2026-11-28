// Title, pause and outcome screens. Every state uses the game's own cast and art.
import { ACTS, BUTTONS, GROUND, PALETTE as P, VIEW_H, VIEW_W } from './config.js';
import { drawButton, drawCranberry, drawFarmer, drawFeather, drawKernel, drawPumpkin, drawSpeech, drawTurkey, ellipse, label, panel, rounded } from './art.js';
import { drawScenery } from './scenery.js';
import { inside } from './input.js';
function vignette(ctx, strength = 0.55) {
  const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 250, VIEW_W / 2, VIEW_H / 2, 780);
  g.addColorStop(0, '#120e1800'); g.addColorStop(1, `#120e18${Math.floor(strength * 255).toString(16).padStart(2, '0')}`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function routeCards(ctx) {
  ACTS.forEach((act, index) => {
    const x = 88 + index * 137;
    rounded(ctx, x, 446, 123, 68, 11);
    ctx.fillStyle = '#2b2029e8'; ctx.fill(); ctx.strokeStyle = '#e0ad6355'; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, `0${index + 1}`, x + 16, 466, 13, P.gold, 'left', '900');
    label(ctx, act.short, x + 16, 491, 16, P.cream, 'left', '900');
    if (index < 2) label(ctx, '›', x + 130, 481, 25, '#d5a75e', 'center', '900');
  });
}

export function drawTitleScreen(ctx, game, mouse, time) {
  drawScenery(ctx, { act: 0, elapsed: 0 }, time);
  const shade = ctx.createLinearGradient(0, 0, VIEW_W, 0);
  shade.addColorStop(0, '#241922f5'); shade.addColorStop(0.49, '#241922cf'); shade.addColorStop(0.75, '#24192222'); shade.addColorStop(1, '#24192255');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const floor = ctx.createLinearGradient(0, 430, 0, VIEW_H); floor.addColorStop(0, '#21192300'); floor.addColorStop(1, '#17131ddd');
  ctx.fillStyle = floor; ctx.fillRect(0, 400, VIEW_W, 320);

  rounded(ctx, 88, 51, 337, 34, 17); ctx.fillStyle = '#36242ddd'; ctx.fill(); ctx.strokeStyle = '#e7b76577'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, 'AN ORIGINAL THANKSGIVING ESCAPE', 256, 68, 12, '#f5cf87', 'center', '900');
  label(ctx, 'THE LAST', 87, 153, 64, P.cream, 'left', '900', 'Georgia, serif');
  label(ctx, 'GOBBLE', 80, 253, 116, P.gold, 'left', '900', 'Georgia, serif');
  ctx.strokeStyle = '#d85d43'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(91, 321); ctx.lineTo(501, 307); ctx.stroke();
  label(ctx, 'Dinner is on the menu.', 92, 355, 28, '#f3dec0', 'left', '700', 'Georgia, serif');
  label(ctx, 'You are not.', 92, 391, 28, '#ef9877', 'left', '700', 'Georgia, serif');
  label(ctx, 'Outrun the farmer. Duck the blade. Avoid the oven.', 93, 426, 16, '#d2bea0', 'left', '600');
  routeCards(ctx);
  drawButton(ctx, BUTTONS.start, 'START ESCAPE', 'ENTER  ·  CLICK  ·  48 SECONDS', inside(mouse, BUTTONS.start));
  label(ctx, 'Jump · slide · sprint · throw corn decoys', 251, 639, 15, '#d8c19c', 'center', '700');
  label(ctx, 'Best escape: ' + Math.max(game.best, 0).toLocaleString('en-US'), 251, 668, 13, '#a89278', 'center', '700');

  // Hero tableau on the right: a huge turkey, a hungry farmer and falling corn.
  ellipse(ctx, 890, 587, 145, 23, '#17131c55');
  drawFarmer(ctx, 1158, 586, 1.62, 'reach', time, -1);
  drawSpeech(ctx, 'THAT’S MY DINNER!', 1072, 269, 240, '#ffb090');
  drawTurkey(ctx, 895, 585, 1.78, 'run', time);
  for (let i = 0; i < 5; i += 1) drawKernel(ctx, 675 + i * 37, 378 + Math.sin(time * 3 + i) * 12, 0.75, i * 0.5);
  drawCranberry(ctx, 755, 543, 0.85, true);
  drawCranberry(ctx, 795, 516, 0.7, true);
  drawPumpkin(ctx, 1250, 622, 1.3);
  drawFeather(ctx, 1080, 493, 1.25, '#e7a34d', 0.8);
  vignette(ctx, 0.32);
  label(ctx, 'FARMYARD  →  PANTRY  →  KITCHEN', 1005, 676, 13, '#f3d6a1', 'center', '900');
}

export function drawPauseScreen(ctx, game, mouse) {
  ctx.fillStyle = '#17131cb9'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 390, 246, 500, 292, '#241c27f7', '#e4b363', 20);
  drawFeather(ctx, 640, 298, 1.1, P.gold, -0.15);
  label(ctx, 'CATCH YOUR BREATH', 640, 351, 37, P.cream, 'center', '900', 'Georgia, serif');
  label(ctx, 'The farmer will wait. Probably.', 640, 397, 18, '#cfb99b', 'center', '600');
  drawButton(ctx, BUTTONS.resume, 'KEEP RUNNING', 'P / ESC TO RESUME', inside(mouse, BUTTONS.resume));
  label(ctx, 'R restart   ·   M sound   ·   E corn decoy', 640, 503, 14, '#a99177', 'center', '600');
}

function stats(ctx, game, x, y, wide = false) {
  const items = [
    ['SCORE', Math.floor(game.score).toLocaleString('en-US')],
    ['DISTANCE', `${Math.floor(game.distance)} m`],
    ['CRANBERRIES', String(game.berries).padStart(2, '0')],
    ['NEAR MISSES', String(game.nearMisses).padStart(2, '0')],
  ];
  const w = wide ? 114 : 150;
  items.forEach(([name, value], index) => {
    const xx = x + index * (w + 12);
    panel(ctx, xx, y, w, 64, '#1c1922e8', '#c89b5a55', 10);
    label(ctx, name, xx + 13, y + 19, 10, '#c7b393', 'left', '900');
    label(ctx, value, xx + 13, y + 44, 23, P.cream, 'left', '900');
  });
}

export function drawEndScreen(ctx, game, mouse, time) {
  const escaped = game.screen === 'escaped';
  drawScenery(ctx, game, time);
  ctx.fillStyle = escaped ? '#17342c38' : '#241522ba'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  vignette(ctx, escaped ? 0.22 : 0.55);

  if (escaped) {
    // A sunrise getaway: turkey safely beyond the gate, farmer left far behind.
    ellipse(ctx, 250, 560, 154, 24, '#1b262455');
    drawFarmer(ctx, 52, 569, 0.76, 'run', time, 1, 0.72);
    drawTurkey(ctx, 310, 564, 1.82, 'jump', time);
    for (let i = 0; i < 4; i += 1) drawCranberry(ctx, 488 + i * 33, 589 - i * 8, 0.7, true);
    rounded(ctx, 700, 107, 335, 38, 19); ctx.fillStyle = '#537a55dd'; ctx.fill(); ctx.strokeStyle = '#cde4a3'; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, 'DINNER IS OFFICIALLY CANCELLED', 867, 126, 14, '#eef3c9', 'center', '900');
    label(ctx, 'ESCAPED!', 696, 229, 82, '#ffe09a', 'left', '900', 'Georgia, serif');
    label(ctx, game.reason, 701, 300, 21, '#fff0d0', 'left', '700');
    label(ctx, 'One brave bird. Three acts. Zero gravy.', 702, 339, 18, '#cfddb5', 'left', '600');
    stats(ctx, game, 700, 390, true);
    const bonus = game.resultBonus || 0;
    panel(ctx, 700, 470, 500, 51, '#2c3f32e8', '#b9cf8d77', 10);
    label(ctx, `ESCAPE BONUS  +${bonus.toLocaleString('en-US')}`, 720, 495, 17, '#dbe9b4', 'left', '900');
    label(ctx, 'BEST  ' + Math.max(game.best, Math.floor(game.score)).toLocaleString('en-US'), 1178, 495, 14, '#f5d899', 'right', '900');
    drawButton(ctx, BUTTONS.restart, 'RUN AGAIN', 'R / ENTER', inside(mouse, BUTTONS.restart));
    drawButton(ctx, BUTTONS.menu, 'TITLE SCREEN', '', inside(mouse, BUTTONS.menu), false);
    label(ctx, 'A faster line. More cranberries. One cleaner getaway.', 310, 670, 16, '#d8e0bd', 'center', '600');
  } else {
    // Comic defeat: the farmer has his feathered prize.
    drawFarmer(ctx, 309, 612, 2.05, 'reach', time, 1);
    drawTurkey(ctx, 421, 420, 1.22, 'caught', time);
    ctx.strokeStyle = '#342a31'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.moveTo(355 + i * 16, 432); ctx.lineTo(390 + i * 12, 545); ctx.stroke(); }
    drawSpeech(ctx, 'GOTCHA, GOBBLE.', 332, 230, 250, '#ffb090');
    label(ctx, 'CAUGHT!', 688, 191, 82, '#ef9679', 'left', '900', 'Georgia, serif');
    label(ctx, game.reason, 695, 265, 21, '#f4d9c2', 'left', '700');
    label(ctx, 'Dinner won this round. Feathers are still free.', 696, 307, 17, '#c8af99', 'left', '600');
    stats(ctx, game, 695, 350, true);
    panel(ctx, 695, 431, 500, 82, '#2b2028e8', '#ce775c66', 12);
    label(ctx, 'NEXT TIME', 715, 454, 11, '#e5a27d', 'left', '900');
    label(ctx, 'Slide under beams. Toss corn to widen the gap.', 715, 483, 16, '#efcfb1', 'left', '700');
    label(ctx, 'BEST  ' + Math.max(game.best, Math.floor(game.score)).toLocaleString('en-US'), 1174, 454, 14, '#f2cf8e', 'right', '900');
    drawButton(ctx, BUTTONS.restart, 'TRY AGAIN', 'R / ENTER', inside(mouse, BUTTONS.restart));
    drawButton(ctx, BUTTONS.menu, 'TITLE SCREEN', '', inside(mouse, BUTTONS.menu), false);
    label(ctx, 'The dinner bell is patient. Your feathers aren’t.', 310, 677, 16, '#c8ad98', 'center', '600');
  }
}

export function drawScreens(ctx, game, mouse, time) {
  if (game.screen === 'title') drawTitleScreen(ctx, game, mouse, time);
  else if (game.screen === 'paused') drawPauseScreen(ctx, game, mouse);
  else if (game.screen === 'caught' || game.screen === 'escaped') drawEndScreen(ctx, game, mouse, time);
}
