// Deterministic showcase states for four genuine browser screenshots. These are
// ordinary game objects drawn by renderGame; no image is edited or composited.
import { GROUND } from './config.js';
import { createGame } from './simulation.js';

export function prepareScreenshotState(name) {
  const game = createGame();
  if (name === 'cover') {
    Object.assign(game, {
      screen: 'playing', act: 2, elapsed: 38.7, distance: 96.75, score: 6840,
      lives: 3, stamina: 62, decoyCharges: 1, gap: 156, farmerMood: 'distracted',
      decoyLife: 1.8, decoy: { x: 190, y: 326, startX: 365, startY: 480, targetX: 170, targetY: 335, progress: 1 },
      berries: 17, nearMisses: 5, combo: 4, comboTime: 2.4, sprinting: false,
      banner: { title: 'NARROW ESCAPE!', detail: 'Cranberry streak ×4 — the garden door is close', life: 4, color: '#d4e6a1' },
      customHazards: [
        { id: 'cover-oven', type: 'oven', x: 850, phase: 0 },
        { id: 'cover-knife', type: 'knife', x: 1080, top: 190, phase: 0.4 },
        { id: 'cover-fence', type: 'fence', x: 1240, phase: 0 },
      ],
      customBerries: [
        { id: 'cover-b1', x: 576, y: 402, taken: false },
        { id: 'cover-b2', x: 616, y: 373, taken: false },
        { id: 'cover-b3', x: 656, y: 402, taken: false },
      ],
    });
    game.player.y = 421; game.player.grounded = false; game.player.vy = -110; game.player.pose = 'jump';
    game.particles = Array.from({ length: 12 }, (_, i) => ({ x: 398 + Math.cos(i) * 40, y: 405 + Math.sin(i) * 28, vx: 0, vy: 0, life: 0.7, color: '#f4cf77', size: 4 }));
    return game;
  }
  if (name === 'caught') {
    Object.assign(game, {
      screen: 'caught', act: 1, elapsed: 27.4, distance: 68.5, score: 3280,
      lives: 0, stamina: 18, decoyCharges: 0, gap: 62, berries: 9, nearMisses: 3,
      reason: 'The pantry beam stopped you — and the farmer did not.',
      best: 7420,
    });
    return game;
  }
  if (name === 'escaped') {
    Object.assign(game, {
      screen: 'escaped', act: 2, elapsed: 46.8, distance: 117, score: 9130,
      lives: 3, stamina: 41, decoyCharges: 1, gap: 214, berries: 21, nearMisses: 8,
      reason: 'Through the garden door — Thanksgiving dinner is cancelled!',
      best: 9130, resultBonus: 1450,
    });
    return game;
  }
  game.best = 7420;
  return game;
}
