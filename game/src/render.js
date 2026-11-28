// Renderer: scenery, choreographed hazards, cast, effects, HUD and full screens.
import { GROUND, PLAYER_X, VIEW_H, VIEW_W } from './config.js';
import { drawCranberries, drawGardenDoor, drawHazards } from './hazards.js';
import { drawScenery, drawActTransition } from './scenery.js';
import { drawFarmer, drawKernel, drawTurkey, ellipse } from './art.js';
import { drawHud } from './hud.js';
import { drawScreens } from './screens.js';

function drawSpeedLines(ctx, game) {
  if (!game.sprinting) return;
  ctx.save(); ctx.strokeStyle = '#fff0c044'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    const y = 170 + i * 43;
    const x = ((i * 193 + game.elapsed * 700) % 1300);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 45 + i % 3 * 24, y); ctx.stroke();
  }
  ctx.restore();
}

function drawWorld(ctx, game, time) {
  ctx.save();
  if (game.shake > 0) ctx.translate(Math.sin(time * 83) * game.shake, Math.cos(time * 67) * game.shake * 0.45);
  drawScenery(ctx, game, time);
  drawSpeedLines(ctx, game);
  drawGardenDoor(ctx, game);
  drawCranberries(ctx, game);
  drawHazards(ctx, game);

  if (game.decoy) drawKernel(ctx, game.decoy.x, game.decoy.y, 1.15, game.elapsed * 6);

  // Contact shadows anchor both runners even at the top of a jump.
  const playerHeight = game.player.y - GROUND;
  ellipse(ctx, PLAYER_X, GROUND + 4, Math.max(22, 48 - playerHeight * 0.12), 9, '#17131c44');
  const farmerX = PLAYER_X - game.gap;
  if (farmerX > -160) {
    ellipse(ctx, farmerX, GROUND + 5, 54, 11, '#17131c44');
    const facing = game.decoy && game.decoy.targetX < farmerX ? -1 : 1;
    drawFarmer(ctx, farmerX, GROUND + 1, 1.08, game.decoyLife > 0 ? 'reach' : 'run', time, facing);
  }

  const flicker = game.player.invincible > 0 && Math.floor(time * 13) % 2 === 0 ? 0.38 : 1;
  drawTurkey(ctx, PLAYER_X, game.player.y, 0.92, game.player.pose, time, 1, flicker);

  for (const particle of game.particles) {
    ctx.globalAlpha = Math.min(1, particle.life * 2);
    ellipse(ctx, particle.x, particle.y, particle.size, particle.size * 0.7, particle.color, null, 0, time * 3);
  }
  ctx.globalAlpha = 1;
  for (const item of game.floats) {
    ctx.globalAlpha = Math.min(1, item.life * 2);
    ctx.font = '900 18px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = '#241a24cc'; ctx.strokeText(item.text, item.x, item.y);
    ctx.fillStyle = item.color; ctx.fillText(item.text, item.x, item.y);
  }
  ctx.globalAlpha = 1;
  drawActTransition(ctx, game);
  ctx.restore();

  if (game.flash > 0) { ctx.fillStyle = `rgba(255,101,71,${game.flash * 0.65})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  drawHud(ctx, game);
}

export function renderGame(ctx, game, mouse, time) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#241a24'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (game.screen === 'title' || game.screen === 'caught' || game.screen === 'escaped') {
    drawScreens(ctx, game, mouse, time);
  } else {
    drawWorld(ctx, game, time);
    if (game.screen === 'paused') drawScreens(ctx, game, mouse, time);
  }
}
