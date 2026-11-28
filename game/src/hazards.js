// Handcrafted obstacle choreography: readable silhouettes, cues and fair hitboxes.
import { CRANBERRY_BEATS, GROUND, HAZARD_BEATS, PALETTE as P, PLAYER_X, SCROLL_SPEED, VIEW_W } from './config.js';
import { drawCranberry, ellipse, label, rounded } from './art.js';

function obstacleX(at, elapsed) {
  return PLAYER_X + (at - elapsed) * SCROLL_SPEED;
}

function cue(ctx, text, x, y, color) {
  rounded(ctx, x - 39, y - 14, 78, 28, 8);
  ctx.fillStyle = '#241c26e8'; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, text, x, y, 14, color, 'center', '900');
}

function drawFence(ctx, x) {
  ctx.save(); ctx.translate(x, GROUND);
  ctx.fillStyle = '#7a5035'; ctx.strokeStyle = '#34282a'; ctx.lineWidth = 4;
  ctx.fillRect(-54, -69, 108, 16); ctx.fillRect(-54, -34, 108, 14);
  for (const px of [-48, 0, 48]) {
    ctx.beginPath(); ctx.moveTo(px - 8, -91); ctx.lineTo(px + 8, -99); ctx.lineTo(px + 8, 0); ctx.lineTo(px - 8, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.strokeStyle = '#d89954'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-48, -64); ctx.lineTo(48, -64); ctx.stroke();
  ctx.restore();
  cue(ctx, 'JUMP', x, GROUND - 127, P.gold);
}

function drawHay(ctx, x) {
  ctx.save(); ctx.translate(x, GROUND);
  rounded(ctx, -55, -76, 110, 76, 17); ctx.fillStyle = '#c79643'; ctx.fill(); ctx.strokeStyle = '#49372a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#8d6734'; ctx.lineWidth = 3;
  for (let i = -42; i < 50; i += 14) { ctx.beginPath(); ctx.moveTo(i, -67); ctx.lineTo(i + 12, -12); ctx.stroke(); }
  ctx.strokeStyle = '#e8bd61'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-43, -17); ctx.lineTo(43, -17); ctx.moveTo(-48, -55); ctx.lineTo(48, -55); ctx.stroke();
  ctx.restore();
  cue(ctx, 'JUMP', x, GROUND - 127, P.gold);
}

function drawPuddle(ctx, x) {
  ctx.save(); ctx.translate(x, GROUND - 2);
  ellipse(ctx, 0, 0, 83, 14, '#402f35', '#291f27', 3);
  ellipse(ctx, -15, -4, 57, 7, '#70524a');
  ctx.strokeStyle = '#b28469'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-15, -4, 34, 4, 0, 0.2, 2.4); ctx.stroke();
  ellipse(ctx, 55, -5, 5, 4, '#c54a42');
  ctx.restore();
  cue(ctx, 'SLIDE', x, GROUND - 76, '#f1b484');
}

function drawBeam(ctx, x) {
  ctx.save(); ctx.translate(x, 0);
  ctx.strokeStyle = '#251f25'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-48, 98); ctx.lineTo(-48, 407); ctx.moveTo(48, 98); ctx.lineTo(48, 407); ctx.stroke();
  rounded(ctx, -83, 401, 166, 55, 7); ctx.fillStyle = '#825436'; ctx.fill(); ctx.strokeStyle = '#33262a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#bd8750'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, 414); ctx.lineTo(70, 414); ctx.moveTo(-70, 443); ctx.lineTo(70, 443); ctx.stroke();
  ellipse(ctx, -55, 430, 4, 4, '#d2ad68'); ellipse(ctx, 55, 430, 4, 4, '#d2ad68');
  ctx.restore();
  cue(ctx, 'SLIDE', x, 490, '#f1b484');
}

function drawCrate(ctx, x) {
  ctx.save(); ctx.translate(x, GROUND);
  rounded(ctx, -49, -78, 98, 78, 7); ctx.fillStyle = '#a96f42'; ctx.fill(); ctx.strokeStyle = '#382b2b'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#69432e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-43, -70); ctx.lineTo(43, -8); ctx.moveTo(43, -70); ctx.lineTo(-43, -8); ctx.stroke();
  ctx.strokeStyle = '#dfaa62'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-43, -72); ctx.lineTo(43, -72); ctx.moveTo(-43, -10); ctx.lineTo(43, -10); ctx.stroke();
  label(ctx, 'SUPPER', 0, -39, 12, '#f1d39b', 'center', '900');
  ctx.restore();
  cue(ctx, 'JUMP', x, GROUND - 130, P.gold);
}

function drawKnife(ctx, x, top, phase) {
  ctx.save(); ctx.translate(x, top);
  ctx.rotate(Math.sin(phase) * 0.08);
  // Cord and carved handle.
  ctx.strokeStyle = '#201d24'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, 0); ctx.stroke();
  rounded(ctx, -14, -10, 28, 62, 8); ctx.fillStyle = '#623b2e'; ctx.fill(); ctx.strokeStyle = '#211c23'; ctx.lineWidth = 3; ctx.stroke();
  ellipse(ctx, -7, 8, 3, 3, '#d6ad68'); ellipse(ctx, 7, 37, 3, 3, '#d6ad68');
  // Broad carving blade, deliberately readable at thumbnail size.
  ctx.beginPath(); ctx.moveTo(-17, 49); ctx.lineTo(18, 49); ctx.lineTo(18, 132); ctx.quadraticCurveTo(9, 159, -10, 168); ctx.quadraticCurveTo(-27, 144, -17, 49);
  ctx.fillStyle = '#dce3d7'; ctx.fill(); ctx.strokeStyle = '#263039'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, 60); ctx.lineTo(8, 60); ctx.lineTo(8, 136); ctx.quadraticCurveTo(0, 149, -10, 148); ctx.closePath();
  ctx.fillStyle = '#f9f2d9'; ctx.fill();
  ctx.strokeStyle = '#81939a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, 62); ctx.lineTo(-18, 133); ctx.stroke();
  ctx.restore();
  cue(ctx, 'SLIDE', x, top + 202, '#f1b484');
}

function drawOven(ctx, x) {
  ctx.save(); ctx.translate(x, GROUND);
  const glow = ctx.createRadialGradient(0, -68, 15, 0, -68, 138);
  glow.addColorStop(0, '#ff8b3877'); glow.addColorStop(1, '#ff8b3800');
  ctx.fillStyle = glow; ctx.fillRect(-140, -208, 280, 280);
  rounded(ctx, -82, -112, 164, 112, 13); ctx.fillStyle = '#414548'; ctx.fill(); ctx.strokeStyle = '#241f27'; ctx.lineWidth = 5; ctx.stroke();
  rounded(ctx, -73, -103, 146, 26, 7); ctx.fillStyle = '#666d6b'; ctx.fill();
  for (let i = 0; i < 4; i += 1) ellipse(ctx, -49 + i * 33, -90, 10, 6, '#292e31', '#9a9f91', 2);
  rounded(ctx, -62, -65, 124, 57, 8); ctx.fillStyle = '#ff8738'; ctx.fill(); ctx.strokeStyle = '#211d24'; ctx.lineWidth = 4; ctx.stroke();
  const fire = ctx.createLinearGradient(0, -62, 0, -9); fire.addColorStop(0, '#fff0a0'); fire.addColorStop(1, '#d84228');
  ctx.fillStyle = fire; ctx.fillRect(-54, -57, 108, 42);
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath(); ctx.moveTo(-50 + i * 22, -12); ctx.quadraticCurveTo(-44 + i * 22, -43, -34 + i * 22, -55); ctx.quadraticCurveTo(-22 + i * 22, -35, -28 + i * 22, -12); ctx.fill();
  }
  ctx.strokeStyle = '#3a3030'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-63, -33); ctx.lineTo(63, -33); ctx.stroke();
  rounded(ctx, 61, -45, 65, 11, 5); ctx.fillStyle = '#31383b'; ctx.fill(); ctx.strokeStyle = '#1d1c23'; ctx.lineWidth = 3; ctx.stroke();
  // Stovepipe and warning plate.
  ctx.fillStyle = '#42484a'; ctx.fillRect(-47, -161, 34, 49); ctx.fillStyle = '#5c6260'; ctx.fillRect(-52, -166, 44, 12);
  rounded(ctx, -37, -140, 74, 22, 5); ctx.fillStyle = '#ead8a7'; ctx.fill();
  label(ctx, 'HOT!', 0, -129, 13, '#a83d2e', 'center', '900');
  ctx.restore();
  cue(ctx, 'JUMP', x, GROUND - 202, P.gold);
}

export function visibleHazards(game) {
  if (game.customHazards) return game.customHazards;
  return HAZARD_BEATS
    .filter((beat) => Math.abs(beat.at - game.elapsed) < 3.8)
    .map((beat) => ({ ...beat, id: `hazard:${beat.at}`, x: obstacleX(beat.at, game.elapsed), phase: beat.at * 2 }));
}

export function hazardBox(hazard) {
  if (hazard.type === 'fence') return { x: hazard.x - 40, y: GROUND - 70, w: 80, h: 70 };
  if (hazard.type === 'hay') return { x: hazard.x - 42, y: GROUND - 64, w: 84, h: 64 };
  if (hazard.type === 'puddle') return { x: hazard.x - 78, y: GROUND - 21, w: 156, h: 21 };
  if (hazard.type === 'beam') return { x: hazard.x - 80, y: 400, w: 160, h: 56 };
  if (hazard.type === 'crate') return { x: hazard.x - 38, y: GROUND - 68, w: 76, h: 68 };
  if (hazard.type === 'knife') return { x: hazard.x - 22, y: hazard.top + 46, w: 44, h: 123 };
  if (hazard.type === 'oven') return { x: hazard.x - 38, y: GROUND - 88, w: 76, h: 88 };
  return { x: hazard.x - 20, y: 0, w: 40, h: 40 };
}

export function drawHazards(ctx, game) {
  for (const hazard of visibleHazards(game)) {
    if (hazard.type === 'fence') drawFence(ctx, hazard.x);
    else if (hazard.type === 'hay') drawHay(ctx, hazard.x);
    else if (hazard.type === 'puddle') drawPuddle(ctx, hazard.x);
    else if (hazard.type === 'beam') drawBeam(ctx, hazard.x);
    else if (hazard.type === 'crate') drawCrate(ctx, hazard.x);
    else if (hazard.type === 'knife') drawKnife(ctx, hazard.x, hazard.top ?? 270, hazard.phase + game.elapsed * 2.2);
    else if (hazard.type === 'oven') drawOven(ctx, hazard.x);
  }
}

export function visibleCranberries(game) {
  if (game.customBerries) return game.customBerries;
  const berries = [];
  for (const beat of CRANBERRY_BEATS) {
    if (Math.abs(beat.at - game.elapsed) > 3.6) continue;
    const baseX = obstacleX(beat.at, game.elapsed);
    const heights = [62, 132, 200];
    for (let i = -1; i <= 1; i += 1) berries.push({ id: `berry:${beat.at}:${i}`, x: baseX + i * 25, y: GROUND - heights[beat.arc] - Math.abs(i) * 12, taken: false });
  }
  return berries;
}

export function drawCranberries(ctx, game) {
  for (const berry of visibleCranberries(game)) {
    if (!berry.taken) drawCranberry(ctx, berry.x, berry.y + Math.sin(game.elapsed * 5 + berry.x) * 3, 0.75, true);
  }
}

export function drawGardenDoor(ctx, game) {
  if (game.elapsed < 44.5 && !game.customHazards) return;
  const x = 1220;
  ctx.save();
  const glow = ctx.createLinearGradient(x - 70, 0, x + 40, 0);
  glow.addColorStop(0, '#e3ad5b00'); glow.addColorStop(1, '#fff0aa99');
  ctx.fillStyle = glow; ctx.fillRect(x - 100, 180, 200, 380);
  rounded(ctx, x - 76, 222, 152, 330, 12); ctx.fillStyle = '#294e47'; ctx.fill(); ctx.strokeStyle = '#d6b779'; ctx.lineWidth = 9; ctx.stroke();
  ellipse(ctx, x + 48, 394, 7, 7, P.gold, '#46352c', 2);
  label(ctx, 'FREEDOM', x, 192, 18, P.cream, 'center', '900');
  ctx.restore();
}
