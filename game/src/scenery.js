// Three hand-drawn stages: dusk farmyard, lamplit barn and hot kitchen.
// All details are canvas paths, so the whole game loads from local files only.

import { ARENA } from './config.js';

function vignette(ctx) {
  const glow = ctx.createRadialGradient(330, 140, 20, 330, 260, 430);
  glow.addColorStop(0, '#ffe7ae3c');
  glow.addColorStop(1, '#00000000');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, ARENA.w, ARENA.h);
  const shade = ctx.createRadialGradient(ARENA.w / 2, ARENA.h / 2, 180, ARENA.w / 2, ARENA.h / 2, 390);
  shade.addColorStop(0, '#00000000');
  shade.addColorStop(1, '#00000060');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, ARENA.w, ARENA.h);
}

function drawFarmyard(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA.h);
  g.addColorStop(0, '#93a562'); g.addColorStop(0.55, '#829454'); g.addColorStop(1, '#677b42');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ARENA.w, ARENA.h);

  // Distant barn and silhouette of a silo above the fence line.
  ctx.fillStyle = '#5b4a38';
  ctx.fillRect(470, 16, 92, 58);
  ctx.fillStyle = '#7c3b2a';
  ctx.beginPath(); ctx.moveTo(458, 18); ctx.lineTo(516, -9); ctx.lineTo(574, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d3329'; ctx.fillRect(500, 38, 24, 36);
  ctx.fillStyle = '#8d7b5c';
  ctx.fillRect(578, 2, 28, 72);
  ctx.beginPath(); ctx.ellipse(592, 2, 14, 5, 0, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = '#6b4429'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(4, 22); ctx.lineTo(ARENA.w - 4, 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, 56); ctx.lineTo(ARENA.w - 4, 56); ctx.stroke();
  ctx.lineWidth = 8;
  for (let x = 20; x < ARENA.w; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x, 74); ctx.stroke();
  }
  ctx.strokeStyle = '#3f5b2c'; ctx.lineWidth = 2;
  for (let i = 0; i < 90; i += 1) {
    const xx = (i * 83) % ARENA.w;
    const yy = 90 + ((i * 137) % 374);
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 3, yy - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xx + 4, yy); ctx.lineTo(xx + 6, yy - 5); ctx.stroke();
  }
  // Pumpkins and corn shocks at the margins.
  for (const [px, py] of [[26, 440], [560, 430], [36, 130]]) {
    ctx.fillStyle = '#c06c2d';
    ctx.beginPath(); ctx.ellipse(px, py, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7e451f'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(px - 6, py, 6, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(px + 6, py, 6, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#4d7c36'; ctx.fillRect(px - 2, py - 15, 4, 6);
  }
  // Leaves drifting across the yard.
  ctx.fillStyle = '#d8a05488';
  for (let i = 0; i < 9; i += 1) {
    const xx = (i * 79 + time * 11) % ARENA.w;
    const yy = 100 + ((i * 61 + time * 17) % 340);
    ctx.beginPath(); ctx.ellipse(xx, yy, 4, 2, 0.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBarn(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA.h);
  g.addColorStop(0, '#9a6a47'); g.addColorStop(1, '#6e452e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ARENA.w, ARENA.h);
  ctx.strokeStyle = '#4b2e20aa'; ctx.lineWidth = 3;
  for (let yy = 20; yy < ARENA.h; yy += 32) {
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(ARENA.w, yy); ctx.stroke();
  }
  ctx.fillStyle = '#55352288';
  for (let xx = 24; xx < ARENA.w; xx += 68) ctx.fillRect(xx, 0, 5, ARENA.h);
  // Roof beams and hanging lamps.
  ctx.strokeStyle = '#3d271c'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(ARENA.w, 12); ctx.stroke();
  ctx.lineWidth = 6;
  for (let xx = 60; xx < ARENA.w; xx += 150) {
    ctx.beginPath(); ctx.moveTo(xx, 12); ctx.lineTo(xx, 62); ctx.stroke();
    ctx.fillStyle = '#e8bd6c';
    ctx.beginPath(); ctx.arc(xx, 72 + Math.sin(time * 2 + xx) * 2, 8, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.11;
    const lamp = ctx.createRadialGradient(xx, 74, 2, xx, 74, 70);
    lamp.addColorStop(0, '#ffe4a0'); lamp.addColorStop(1, '#00000000');
    ctx.fillStyle = lamp;
    ctx.beginPath(); ctx.arc(xx, 74, 70, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e8bd6c';
  }
  // Loft window with a shaft of moonlight.
  ctx.fillStyle = '#283545';
  ctx.fillRect(490, 76, 74, 54);
  ctx.strokeStyle = '#3f291e'; ctx.lineWidth = 4; ctx.strokeRect(490, 76, 74, 54);
  ctx.beginPath(); ctx.moveTo(527, 76); ctx.lineTo(527, 130); ctx.moveTo(490, 103); ctx.lineTo(564, 103); ctx.stroke();
  ctx.fillStyle = '#fff0c455';
  ctx.beginPath(); ctx.moveTo(500, 130); ctx.lineTo(554, 130); ctx.lineTo(590, 300); ctx.lineTo(460, 300); ctx.closePath(); ctx.fill();
  // Tools and stacked crates along the edges.
  ctx.strokeStyle = '#54402c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(32, 130); ctx.lineTo(32, 220); ctx.moveTo(18, 130); ctx.lineTo(46, 130); ctx.stroke();
  ctx.fillStyle = '#6b472d';
  ctx.fillRect(546, 400, 50, 42); ctx.fillRect(552, 360, 38, 38);
  ctx.strokeStyle = '#3d291d'; ctx.lineWidth = 2; ctx.strokeRect(546, 400, 50, 42); ctx.strokeRect(552, 360, 38, 38);
  ctx.fillStyle = '#d8b07a55';
  for (let i = 0; i < 16; i += 1) {
    ctx.beginPath(); ctx.arc((i * 113 + time * 6) % ARENA.w, 120 + (i * 71) % 340, 1.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawKitchen(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA.h);
  g.addColorStop(0, '#a89a88'); g.addColorStop(1, '#7d7063');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ARENA.w, ARENA.h);
  // Chequered tiles with a worn sheen.
  for (let yy = 120; yy < ARENA.h; yy += 48) {
    for (let xx = ((yy / 48) % 2) ? 24 : 0; xx < ARENA.w; xx += 48) {
      ctx.fillStyle = '#00000016'; ctx.fillRect(xx, yy, 48, 48);
    }
  }
  ctx.strokeStyle = '#ffffff12'; ctx.lineWidth = 1;
  for (let xx = 0; xx < ARENA.w; xx += 48) {
    ctx.beginPath(); ctx.moveTo(xx, 120); ctx.lineTo(xx, ARENA.h); ctx.stroke();
  }
  for (let yy = 120; yy < ARENA.h; yy += 48) {
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(ARENA.w, yy); ctx.stroke();
  }
  // Upper wall: cabinets, window, hanging utensils.
  ctx.fillStyle = '#b9a58c'; ctx.fillRect(0, 0, ARENA.w, 120);
  ctx.fillStyle = '#6d5b49'; ctx.fillRect(0, 116, ARENA.w, 6);
  ctx.fillStyle = '#e0d0b2';
  ctx.fillRect(18, 16, 134, 84); ctx.fillRect(460, 14, 138, 88);
  ctx.strokeStyle = '#6b5946'; ctx.lineWidth = 3;
  ctx.strokeRect(18, 16, 134, 84); ctx.strokeRect(460, 14, 138, 88);
  ctx.beginPath(); ctx.moveTo(85, 16); ctx.lineTo(85, 100); ctx.moveTo(529, 14); ctx.lineTo(529, 102); ctx.stroke();
  ctx.fillStyle = '#5b4635';
  ctx.fillRect(75, 52, 8, 4); ctx.fillRect(88, 52, 8, 4);
  ctx.fillRect(519, 50, 8, 4); ctx.fillRect(532, 50, 8, 4);
  ctx.fillStyle = '#364657'; ctx.fillRect(190, 12, 210, 94);
  ctx.fillStyle = '#ffd98c'; ctx.fillRect(200, 22, 190, 74);
  ctx.fillStyle = '#e2a569';
  ctx.beginPath(); ctx.arc(324, 58, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b5946'; ctx.lineWidth = 4;
  ctx.strokeRect(190, 12, 210, 94);
  ctx.beginPath(); ctx.moveTo(295, 12); ctx.lineTo(295, 106); ctx.moveTo(190, 59); ctx.lineTo(400, 59); ctx.stroke();
  // Counter with a pie, pot and steam.
  ctx.fillStyle = '#7a5a40'; ctx.fillRect(0, 108, ARENA.w, 18);
  ctx.fillStyle = '#5e4432'; ctx.fillRect(0, 122, ARENA.w, 8);
  ctx.fillStyle = '#c49155';
  ctx.beginPath(); ctx.ellipse(96, 106, 28, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a75e35';
  ctx.beginPath(); ctx.ellipse(96, 104, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f2ce94'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.moveTo(96 + i * 7, 100); ctx.lineTo(96 + i * 7 + 5, 107); ctx.stroke();
  }
  ctx.fillStyle = '#454f52';
  ctx.fillRect(566, 82, 38, 26);
  ctx.strokeStyle = '#2b3335'; ctx.lineWidth = 3; ctx.strokeRect(566, 82, 38, 26);
  ctx.fillStyle = '#ffffff33';
  for (let i = 0; i < 3; i += 1) {
    const sy = 76 - ((time * 18 + i * 19) % 42);
    ctx.beginPath(); ctx.ellipse(585 + Math.sin(time + i) * 5, sy, 6, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Hanging pans and a recipe card add comic detail to the danger zone.
  ctx.strokeStyle = '#544436'; ctx.lineWidth = 2;
  for (const px of [424, 452, 480]) {
    ctx.beginPath(); ctx.moveTo(px, 16); ctx.lineTo(px, 60); ctx.stroke();
    ctx.fillStyle = '#3e484a';
    ctx.beginPath(); ctx.ellipse(px, 68, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(565, 178); ctx.rotate(0.07);
  ctx.fillStyle = '#f5e6c8'; ctx.fillRect(-32, -24, 64, 48);
  ctx.strokeStyle = '#c19c6b'; ctx.lineWidth = 2; ctx.strokeRect(-32, -24, 64, 48);
  ctx.fillStyle = '#8a5433'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THANKS-', 0, -8); ctx.fillText('GIVING', 0, 3); ctx.fillText('MENU', 0, 14);
  ctx.restore();
}

export function drawGround(ctx, stage, time) {
  if (stage.name === 'KITCHEN') drawKitchen(ctx, time);
  else if (stage.name === 'BARN') drawBarn(ctx, time);
  else drawFarmyard(ctx, time);
  vignette(ctx);
}
