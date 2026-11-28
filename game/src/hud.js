// Diegetic HUD: route, objective, dinner bell, feathers, farmer pressure and tools.
import { ACTS, CONTROLS, GOAL_DISTANCE, PALETTE as P, VIEW_W } from './config.js';
import { drawCranberry, drawFeather, ellipse, label, panel, rounded } from './art.js';

function key(ctx, text, x, y, w = 50) {
  rounded(ctx, x, y - 12, w, 24, 6); ctx.fillStyle = '#f1dfbd'; ctx.fill();
  ctx.strokeStyle = '#776351'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, text, x + w / 2, y, 12, '#3e3030', 'center', '900');
}

function meter(ctx, x, y, w, value, color) {
  rounded(ctx, x, y, w, 8, 4); ctx.fillStyle = '#0f151acc'; ctx.fill();
  if (value > 0) { rounded(ctx, x + 1, y + 1, Math.max(8, (w - 2) * value), 6, 3); ctx.fillStyle = color; ctx.fill(); }
}

export function drawHud(ctx, game) {
  const act = ACTS[game.act];
  const bell = Math.max(0, Math.ceil(48 - game.elapsed));
  const progress = Math.min(1, game.distance / GOAL_DISTANCE);

  // Main brass-and-ink instrument bar.
  const top = ctx.createLinearGradient(0, 0, 0, 98);
  top.addColorStop(0, '#211a24fa'); top.addColorStop(1, '#30232ae8');
  ctx.fillStyle = top; ctx.fillRect(0, 0, VIEW_W, 98);
  ctx.strokeStyle = '#dca85c88'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 97); ctx.lineTo(VIEW_W, 97); ctx.stroke();
  drawFeather(ctx, 29, 27, 0.72, P.gold, -0.35);
  label(ctx, 'THE LAST GOBBLE', 52, 29, 24, P.cream, 'left', '900', 'Georgia, serif');
  label(ctx, `${act.kicker}  ·  ${act.name}`, 53, 61, 15, P.gold, 'left', '900');
  label(ctx, act.goal, 53, 82, 12, '#c8bba5', 'left', '600');

  // Three-node flight path with explicit distance.
  panel(ctx, 370, 15, 350, 67, '#171820c9', '#bf9a5d55', 12);
  label(ctx, 'ESCAPE ROUTE', 389, 33, 11, '#cdbd9e', 'left', '900');
  label(ctx, `${Math.floor(game.distance)} / ${GOAL_DISTANCE} m`, 701, 33, 12, P.cream, 'right', '900');
  ctx.strokeStyle = '#79654f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(407, 62); ctx.lineTo(684, 62); ctx.stroke();
  ctx.strokeStyle = P.gold; ctx.beginPath(); ctx.moveTo(407, 62); ctx.lineTo(407 + 277 * progress, 62); ctx.stroke();
  ACTS.forEach((stage, index) => {
    const x = 407 + index * 138.5;
    ellipse(ctx, x, 62, 10, 10, index <= game.act ? P.gold : '#494047', index === game.act ? P.cream : '#7d6958', 2);
    label(ctx, String(index + 1), x, 62, 10, index <= game.act ? P.ink : '#c6b394', 'center', '900');
    label(ctx, stage.short, x, 79, 9, index === game.act ? P.cream : '#968777', 'center', '800');
  });

  // Score, cranberries, feathers and countdown.
  panel(ctx, 740, 15, 170, 67, '#171820c9', '#bf9a5d55', 12);
  label(ctx, 'SCORE', 758, 33, 11, '#cbb99a', 'left', '900');
  label(ctx, Math.floor(game.score).toLocaleString('en-US'), 758, 62, 27, P.cream, 'left', '900');
  drawCranberry(ctx, 877, 57, 0.6);
  label(ctx, String(game.berries).padStart(2, '0'), 895, 62, 15, '#f0c48a', 'left', '900');

  panel(ctx, 922, 15, 145, 67, '#171820c9', '#bf9a5d55', 12);
  label(ctx, 'FEATHERS', 938, 33, 11, '#cbb99a', 'left', '900');
  for (let i = 0; i < 3; i += 1) drawFeather(ctx, 950 + i * 37, 64, 0.63, i < game.lives ? P.gold : '#55444a', -0.2 + i * 0.18);

  panel(ctx, 1079, 15, 181, 67, bell <= 10 ? '#50272bea' : '#171820c9', bell <= 10 ? '#ef765d' : '#bf9a5d55', 12);
  label(ctx, 'DINNER BELL', 1096, 33, 11, bell <= 10 ? '#ffad8b' : '#cbb99a', 'left', '900');
  label(ctx, `00:${String(bell).padStart(2, '0')}`, 1096, 63, 28, bell <= 10 ? '#ff8c70' : P.cream, 'left', '900');
  meter(ctx, 1180, 68, 63, bell / 48, bell <= 10 ? '#ed6a50' : '#8da463');

  // Farmer pressure card explains why corn and sprinting matter.
  const gapMeters = Math.max(0, Math.round(game.gap / 15));
  const danger = game.gap < 170;
  panel(ctx, 22, 122, 222, 106, danger ? '#4a252bea' : '#211b25e8', danger ? '#f1785e' : '#c69c5f88', 13);
  ellipse(ctx, 47, 148, 8, 8, danger ? '#ff795e' : '#b8cb83');
  label(ctx, game.decoyLife > 0 ? 'FARMER DISTRACTED' : (danger ? 'FARMER CLOSE!' : 'FARMER PURSUIT'), 65, 148, 13, danger ? '#ffad88' : '#e9d5ac', 'left', '900');
  label(ctx, `${gapMeters} m`, 42, 184, 28, P.cream, 'left', '900');
  label(ctx, 'behind you', 112, 184, 13, '#bfae93', 'left', '600');
  meter(ctx, 42, 209, 181, Math.min(1, game.gap / 390), danger ? '#ed6b50' : '#9ab372');

  // Objective toast and combo stay close to the action.
  if (game.banner) {
    const alpha = Math.min(1, game.banner.life * 2.5);
    ctx.save(); ctx.globalAlpha = alpha;
    panel(ctx, 476, 128, 390, 82, '#211a24ed', `${game.banner.color || P.gold}aa`, 14);
    label(ctx, game.banner.title, 671, 155, 28, game.banner.color || P.gold, 'center', '900', 'Georgia, serif');
    label(ctx, game.banner.detail, 671, 189, 14, '#ead8b9', 'center', '600');
    ctx.restore();
  }
  if (game.combo > 1 && game.comboTime > 0) {
    label(ctx, `CLEAN ESCAPE ×${game.combo}`, 1045, 145, 17, '#c7dfa0', 'center', '900');
  }

  // Bottom control deck: stamina, corn charges and immediate action prompts.
  const bottom = ctx.createLinearGradient(0, 650, 0, 720);
  bottom.addColorStop(0, '#211a24ed'); bottom.addColorStop(1, '#17131c');
  ctx.fillStyle = bottom; ctx.fillRect(0, 650, VIEW_W, 70);
  ctx.strokeStyle = '#dca85c66'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(VIEW_W, 650); ctx.stroke();
  label(ctx, 'SPRINT', 29, 674, 11, '#cbb99a', 'left', '900');
  key(ctx, 'SHIFT', 29, 699, 62);
  meter(ctx, 105, 695, 168, game.stamina / 100, game.stamina < 20 ? '#e76f51' : '#a9c37c');
  label(ctx, `${Math.ceil(game.stamina)}%`, 282, 699, 12, P.cream, 'left', '900');

  label(ctx, 'CORN DECOYS', 352, 674, 11, '#cbb99a', 'left', '900');
  key(ctx, 'E / CLICK', 352, 699, 88);
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, 466 + i * 24, 699, 8, 11, i < game.decoyCharges ? P.gold : '#55444a', i < game.decoyCharges ? '#fff0b0' : '#6b555b', 1.5, 0.35);
  }

  label(ctx, 'JUMP', 595, 674, 11, '#cbb99a', 'left', '900');
  key(ctx, 'SPACE', 595, 699, 62);
  label(ctx, 'SLIDE', 703, 674, 11, '#cbb99a', 'left', '900');
  key(ctx, 'S / ↓', 703, 699, 62);
  label(ctx, 'PAUSE', 811, 674, 11, '#cbb99a', 'left', '900');
  key(ctx, 'P', 811, 699, 40);
  label(ctx, 'SOUND', 897, 674, 11, '#cbb99a', 'left', '900');
  key(ctx, 'M', 897, 699, 40);

  panel(ctx, 1010, 666, 246, 38, '#32252bd9', '#b78e5855', 9);
  label(ctx, '120 m TO FREEDOM', 1133, 678, 15, P.cream, 'center', '900');
  label(ctx, 'Jump fences · slide beams · dodge blades', 1133, 697, 10, '#bba88d', 'center', '600');
}

export function drawMuteIcon(ctx, muted) {
  panel(ctx, 1194, 112, 66, 34, '#211b25dd', '#b78e5855', 8);
  label(ctx, muted ? 'MUTED' : 'SOUND', 1227, 129, 11, muted ? '#a99583' : '#f3d79e', 'center', '900');
}
