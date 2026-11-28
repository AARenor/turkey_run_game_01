// Layered, original Thanksgiving environments with three distinct acts.
import { ACTS, GROUND, PALETTE as P, VIEW_H, VIEW_W } from './config.js';
import { drawPumpkin, ellipse, label, rounded } from './art.js';

function tree(ctx, x, ground, scale, colors = ['#9b633e', '#c4773e', '#dda04c']) {
  ctx.save(); ctx.translate(x, ground); ctx.scale(scale, scale);
  ctx.strokeStyle = '#4c3930'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-3, -116); ctx.moveTo(-2, -67); ctx.lineTo(-43, -107); ctx.moveTo(0, -86); ctx.lineTo(38, -124); ctx.stroke();
  ellipse(ctx, -44, -124, 54, 48, colors[0], '#513a2e', 3);
  ellipse(ctx, 24, -140, 63, 57, colors[1], '#513a2e', 3);
  ellipse(ctx, -7, -174, 58, 48, colors[2], '#513a2e', 3);
  ellipse(ctx, -25, -180, 17, 12, '#efb85e55');
  ctx.restore();
}

function cloud(ctx, x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, -40, 5, 46, 18, color);
  ellipse(ctx, 0, -7, 51, 28, color);
  ellipse(ctx, 43, 6, 43, 19, color);
  ctx.restore();
}

function fence(ctx, x, y, width, color = '#d5b17a') {
  ctx.fillStyle = color; ctx.strokeStyle = '#6c5039'; ctx.lineWidth = 3;
  ctx.fillRect(x, y - 70, width, 13); ctx.fillRect(x, y - 35, width, 12);
  for (let px = x + 8; px < x + width; px += 64) {
    ctx.beginPath(); ctx.moveTo(px, y - 93); ctx.lineTo(px + 18, y - 101); ctx.lineTo(px + 18, y); ctx.lineTo(px, y); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
}

function barn(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#8d3f34'; ctx.strokeStyle = '#4e3030'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-160, 0); ctx.lineTo(-160, -170); ctx.lineTo(0, -255); ctx.lineTo(160, -170); ctx.lineTo(160, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5e3030';
  ctx.beginPath(); ctx.moveTo(-160, -170); ctx.lineTo(0, -255); ctx.lineTo(160, -170); ctx.lineTo(107, -170); ctx.lineTo(0, -222); ctx.lineTo(-107, -170); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d7b17c';
  for (let yy = -154; yy < -10; yy += 26) { ctx.fillRect(-151, yy, 302, 3); }
  rounded(ctx, -52, -126, 104, 126, 4); ctx.fillStyle = '#4a3030'; ctx.fill(); ctx.strokeStyle = '#e5c894'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#b6785b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-48, -120); ctx.lineTo(48, -4); ctx.moveTo(48, -120); ctx.lineTo(-48, -4); ctx.stroke();
  rounded(ctx, -35, -77, 70, 52, 4); ctx.fillStyle = '#ecc77f'; ctx.fill();
  ctx.strokeStyle = '#5e4034'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -77); ctx.lineTo(0, -25); ctx.moveTo(-35, -51); ctx.lineTo(35, -51); ctx.stroke();
  ctx.fillStyle = '#d9b477'; ctx.fillRect(-190, -8, 380, 14);
  ctx.restore();
}

function jar(ctx, x, y, color, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  rounded(ctx, -16, -45, 32, 45, 8); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#2b252c'; ctx.lineWidth = 3; ctx.stroke();
  rounded(ctx, -18, -52, 36, 11, 4); ctx.fillStyle = '#b89b70'; ctx.fill(); ctx.stroke();
  rounded(ctx, -11, -31, 22, 17, 3); ctx.fillStyle = '#f5dfb6'; ctx.fill();
  ctx.restore();
}

function pot(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 0, 0, 39, 10, '#273b3e', '#17292d', 3);
  rounded(ctx, -36, -54, 72, 55, 15); ctx.fillStyle = '#b56a43'; ctx.fill(); ctx.strokeStyle = '#382e2d'; ctx.lineWidth = 4; ctx.stroke();
  ellipse(ctx, 0, -54, 37, 10, '#d18a55', '#382e2d', 3);
  ctx.strokeStyle = '#382e2d'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-34, -39); ctx.lineTo(-52, -34); ctx.moveTo(34, -39); ctx.lineTo(52, -34); ctx.stroke();
  ctx.strokeStyle = '#e1a765'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -30, 22, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function farmyard(ctx, elapsed) {
  const drift = elapsed * 34;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, '#efab68'); sky.addColorStop(0.62, '#f6d797'); sky.addColorStop(1, '#d8c481');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ellipse(ctx, 1035 - drift * 0.05, 168, 72, 72, '#ffe6a0');
  cloud(ctx, 180 - drift * 0.04, 172, 1.1, '#ffe6b5aa');
  cloud(ctx, 750 - drift * 0.04, 235, 0.85, '#ffe6b577');

  ctx.fillStyle = '#b5a369';
  ctx.beginPath(); ctx.moveTo(0, 395);
  for (let x = 0; x <= VIEW_W + 100; x += 80) ctx.lineTo(x, 300 + Math.sin((x + drift * 0.15) * 0.006) * 36 + Math.sin(x * 0.017) * 15);
  ctx.lineTo(VIEW_W, GROUND); ctx.lineTo(0, GROUND); ctx.fill();
  ctx.fillStyle = '#86905b';
  ctx.beginPath(); ctx.moveTo(0, 450);
  for (let x = 0; x <= VIEW_W + 100; x += 60) ctx.lineTo(x, 378 + Math.sin((x + drift * 0.3) * 0.008) * 26);
  ctx.lineTo(VIEW_W, GROUND); ctx.lineTo(0, GROUND); ctx.fill();

  barn(ctx, 855 - drift * 0.22, 456, 0.76);
  ctx.fillStyle = '#746549'; ctx.fillRect(1048 - drift * 0.2, 267, 54, 189);
  ctx.beginPath(); ctx.arc(1075 - drift * 0.2, 267, 27, Math.PI, 0); ctx.fill();
  tree(ctx, 1260 - drift * 0.32, 481, 1.1, ['#a25b36', '#c8793d', '#daa04d']);
  fence(ctx, -40 - (drift * 0.45) % 140, 502, 890, '#c7a16c');
  tree(ctx, 40 - (drift * 0.5) % 1500, 535, 1.35);
}

function pantry(ctx, elapsed) {
  const drift = elapsed * 38;
  const wall = ctx.createLinearGradient(0, 0, 0, GROUND);
  wall.addColorStop(0, '#34343f'); wall.addColorStop(1, '#795044');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#2d2a32';
  for (let x = -80 - (drift * 0.35) % 180; x < VIEW_W + 100; x += 180) ctx.fillRect(x, 0, 18, GROUND);

  // Deep shelves with preserves, sacks and labels.
  for (let row = 0; row < 3; row += 1) {
    const y = 186 + row * 122;
    const offset = (drift * 0.52) % 210;
    ctx.fillStyle = '#3a2b2c'; ctx.fillRect(0, y + 48, VIEW_W, 18);
    ctx.fillStyle = '#a0704a'; ctx.fillRect(0, y + 48, VIEW_W, 7);
    for (let x = -100 - offset; x < VIEW_W + 100; x += 145) {
      if ((Math.floor((x + offset) / 145) + row) % 4 === 0) {
        ctx.beginPath(); ctx.moveTo(x, y + 45); ctx.quadraticCurveTo(x + 6, y - 24, x + 43, y - 25); ctx.quadraticCurveTo(x + 80, y - 24, x + 86, y + 45); ctx.closePath();
        ctx.fillStyle = '#c19a68'; ctx.fill(); ctx.strokeStyle = '#49342e'; ctx.lineWidth = 3; ctx.stroke();
        label(ctx, 'FLOUR', x + 43, y + 14, 12, '#78513a', 'center', '900');
      } else {
        jar(ctx, x + 42, y + 47, ['#9a493d', '#78844c', '#bf7944', '#74546b'][(row + Math.floor(x / 145) + 4) % 4], 1.05);
      }
    }
  }
  // Exposed beam and hanging herbs.
  ctx.fillStyle = '#4b322b'; ctx.fillRect(0, 106, VIEW_W, 35);
  ctx.fillStyle = '#a06b45'; ctx.fillRect(0, 106, VIEW_W, 7);
  for (let x = 100 - (drift * 0.72) % 420; x < VIEW_W + 100; x += 420) {
    ctx.strokeStyle = '#c7a66b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 184); ctx.stroke();
    for (let i = 0; i < 6; i += 1) ellipse(ctx, x + Math.sin(i) * 12, 190 + i * 8, 8, 14, i % 2 ? '#6f7e4b' : '#899459', '#364332', 2, i * 0.4);
  }
  // Floor boards and barrels.
  ctx.fillStyle = '#73503e'; ctx.fillRect(0, GROUND, VIEW_W, VIEW_H - GROUND);
  ctx.strokeStyle = '#48352f'; ctx.lineWidth = 3;
  for (let x = -100 - (drift * 0.9) % 150; x < VIEW_W + 100; x += 150) { ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x - 30, VIEW_H); ctx.stroke(); }
  for (let y = GROUND + 36; y < VIEW_H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke(); }
  for (let x = 1050 - (drift * 0.6) % 1300; x < VIEW_W + 120; x += 1300) {
    rounded(ctx, x, 445, 96, 107, 20); ctx.fillStyle = '#98623f'; ctx.fill(); ctx.strokeStyle = '#3e302b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#4c3b32'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + 13, 467); ctx.lineTo(x + 83, 467); ctx.moveTo(x + 13, 530); ctx.lineTo(x + 83, 530); ctx.stroke();
  }
}

function kitchen(ctx, elapsed) {
  const drift = elapsed * 42;
  const wall = ctx.createLinearGradient(0, 0, 0, GROUND);
  wall.addColorStop(0, '#28444a'); wall.addColorStop(1, '#57736a');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Tiles.
  ctx.strokeStyle = '#a6b5a044'; ctx.lineWidth = 2;
  for (let x = -40 - (drift * 0.12) % 100; x < VIEW_W + 80; x += 100) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND); ctx.stroke(); }
  for (let y = 40; y < GROUND; y += 84) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke(); }
  // Window with evening garden.
  const wx = 900 - (drift * 0.1) % 500;
  rounded(ctx, wx, 130, 230, 190, 8); ctx.fillStyle = '#192d34'; ctx.fill(); ctx.strokeStyle = '#d0ad72'; ctx.lineWidth = 12; ctx.stroke();
  const outside = ctx.createLinearGradient(0, 130, 0, 320); outside.addColorStop(0, '#e69d68'); outside.addColorStop(1, '#526b65');
  ctx.fillStyle = outside; ctx.fillRect(wx + 10, 140, 210, 170);
  ellipse(ctx, wx + 166, 188, 30, 30, '#ffe0a0');
  ctx.fillStyle = '#344d48'; ctx.beginPath(); ctx.moveTo(wx + 10, 275); ctx.lineTo(wx + 70, 236); ctx.lineTo(wx + 135, 284); ctx.lineTo(wx + 220, 245); ctx.lineTo(wx + 220, 310); ctx.lineTo(wx + 10, 310); ctx.fill();
  ctx.strokeStyle = '#d0ad72'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx + 115, 137); ctx.lineTo(wx + 115, 313); ctx.moveTo(wx + 7, 228); ctx.lineTo(wx + 223, 228); ctx.stroke();

  // Counter, cabinets and hanging copper pans.
  ctx.fillStyle = '#5b4237'; ctx.fillRect(0, 405, VIEW_W, 147);
  ctx.fillStyle = '#c59865'; ctx.fillRect(0, 396, VIEW_W, 18);
  for (let x = -70 - (drift * 0.55) % 260; x < VIEW_W + 100; x += 260) {
    rounded(ctx, x, 426, 228, 116, 7); ctx.fillStyle = '#795c47'; ctx.fill(); ctx.strokeStyle = '#3b322f'; ctx.lineWidth = 4; ctx.stroke();
    ellipse(ctx, x + 114, 448, 5, 5, '#e0b76d', '#3b322f', 2);
  }
  ctx.fillStyle = '#392d2d'; ctx.fillRect(0, 90, VIEW_W, 20);
  for (let x = 135 - (drift * 0.7) % 440; x < VIEW_W + 100; x += 440) {
    pot(ctx, x, 273, 0.9);
    ctx.strokeStyle = '#c59c62'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, 92); ctx.lineTo(x, 218); ctx.stroke();
  }
  // Recipe board.
  const bx = 390 - (drift * 0.18) % 1600;
  rounded(ctx, bx, 152, 225, 154, 8); ctx.fillStyle = '#243b39'; ctx.fill(); ctx.strokeStyle = '#b98d58'; ctx.lineWidth = 8; ctx.stroke();
  label(ctx, 'TONIGHT’S MENU', bx + 112, 179, 17, '#e9cf96', 'center', '900');
  label(ctx, 'ROAST TURKEY', bx + 112, 214, 22, '#e68b71', 'center', '900');
  ctx.strokeStyle = '#e68b7188'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx + 43, 214); ctx.lineTo(bx + 181, 214); ctx.stroke();
  label(ctx, 'NO TURKEY?  CANCEL.', bx + 112, 263, 15, '#bfd2a1', 'center', '700');
  ctx.fillStyle = '#8e7b65'; ctx.fillRect(0, GROUND, VIEW_W, VIEW_H - GROUND);
  ctx.strokeStyle = '#5f5449'; ctx.lineWidth = 3;
  for (let x = -80 - (drift * 0.95) % 160; x < VIEW_W + 100; x += 160) { ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x - 35, VIEW_H); ctx.stroke(); }
  for (let y = GROUND + 42; y < VIEW_H; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke(); }
}

function groundDetails(ctx, act, elapsed) {
  const speed = [1, 1.08, 1.16][act] * 330;
  const offset = (elapsed * speed) % 260;
  for (let x = -offset; x < VIEW_W + 260; x += 260) {
    if (act === 0) {
      drawPumpkin(ctx, x + 70, GROUND + 15, 0.85);
      ctx.strokeStyle = '#9e8146'; ctx.lineWidth = 4;
      for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.moveTo(x + 135 + i * 9, GROUND + 10); ctx.quadraticCurveTo(x + 144 + i * 9, GROUND - 25, x + 156 + i * 9, GROUND - 33); ctx.stroke(); }
      ellipse(ctx, x + 176, GROUND + 4, 22, 8, '#3f493344');
    } else if (act === 1) {
      rounded(ctx, x + 75, GROUND - 39, 65, 44, 16); ctx.fillStyle = '#c2a070'; ctx.fill(); ctx.strokeStyle = '#4a3730'; ctx.lineWidth = 3; ctx.stroke();
      label(ctx, 'CORN', x + 107, GROUND - 17, 12, '#79543b', 'center', '900');
    } else {
      pot(ctx, x + 82, GROUND + 2, 0.78);
      ctx.fillStyle = '#d2b17a'; ctx.fillRect(x + 157, GROUND - 12, 62, 18);
    }
  }
}

export function drawScenery(ctx, game, time) {
  const act = game.act;
  if (act === 0) farmyard(ctx, game.elapsed);
  else if (act === 1) pantry(ctx, game.elapsed);
  else kitchen(ctx, game.elapsed);
  groundDetails(ctx, act, game.elapsed);

  // Wind-blown leaves sit behind the actors but establish motion and season.
  ctx.save();
  for (let i = 0; i < 12; i += 1) {
    const x = ((i * 173 + time * (28 + i * 2) - game.elapsed * 36) % 1450 + 1450) % 1450 - 80;
    const y = 140 + ((i * 79 + Math.sin(time + i) * 24) % 330);
    ctx.translate(x, y); ctx.rotate(time * 1.2 + i);
    ellipse(ctx, 0, 0, 8, 4, i % 3 ? '#d68c42aa' : '#a44936aa');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.restore();
}

export function drawActTransition(ctx, game) {
  if (game.transition <= 0) return;
  const alpha = Math.min(1, game.transition * 1.5);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = '#211a24'; ctx.fillRect(0, 98, VIEW_W, 548);
  label(ctx, ACTS[game.act].kicker, VIEW_W / 2, 267, 22, P.gold, 'center', '900');
  label(ctx, ACTS[game.act].name, VIEW_W / 2, 335, 62, P.cream, 'center', '900', 'Georgia, serif');
  label(ctx, ACTS[game.act].goal, VIEW_W / 2, 398, 22, '#d7c7aa', 'center', '700');
  ctx.strokeStyle = P.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(420, 440); ctx.lineTo(860, 440); ctx.stroke();
  ctx.restore();
}
