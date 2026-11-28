// Renderer: routes each game state to its screen module. Drawing never
// mutates game state; the simulation lives in world.js.

import { VIEW_H, VIEW_W } from './config.js';
import {
  drawBottomBar, drawObjectivePanel, drawPlayfield, drawStatusPanel, drawTopBar,
} from './hud.js';
import { BUTTONS, drawEndScreen, drawTitleScreen } from './screens.js';

export { BUTTONS };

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
  drawStatusPanel(ctx, game);
  drawPlayfield(ctx, game);
  drawBottomBar(ctx, game);
}
