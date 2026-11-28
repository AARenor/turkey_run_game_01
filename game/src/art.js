// Hand-drawn-with-code art: all character, prop and scenery shapes are Canvas 2D paths.
import { ACTS, CREAM, FARMER, INK, TURKEY } from './config.js';

function ellipse(ctx, x, y, rx, ry, fill, stroke = INK, width = 3) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
}

function shape(ctx, points, fill, stroke = INK, width = 3) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
}

function roundBox(ctx, x, y, w, h, r, fill, stroke = INK, width = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
}

// The hero: a plump, wide-eyed turkey whose tail spreads into five patterned feathers.
export function drawTurkey(ctx, x, y, pose, t, alpha = 1) {
  const bob = pose === 'run' ? Math.sin(t * 15) * 3 : 0;
  const crouch = pose === 'slide' ? 24 : pose === 'hide' ? 34 : 0;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y + bob);
  if (pose === 'hide') ctx.scale(0.8, 0.7);
  if (pose === 'slide') ctx.scale(1.12, 0.68);

  ellipse(ctx, 4, 1, 44, 8, 'rgba(42,29,20,0.22)', null);

  // Tail fan, drawn back to front.
  for (let i = 0; i < 5; i++) {
    const angle = (-1.12 + i * 0.56);
    ctx.save();
    ctx.translate(-15, -56 + crouch * 0.3);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-26, -38, -24, -94, 0, -106);
    ctx.bezierCurveTo(24, -94, 26, -38, 0, 0);
    ctx.fillStyle = TURKEY.tail[i];
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ellipse(ctx, 0, -74, 13, 16, '#f4d79a', INK, 2.5);
    ellipse(ctx, 0, -74, 6, 8, '#a76538', null);
    ctx.restore();
  }

  // Legs with running feet.
  const stride = pose === 'run' ? Math.sin(t * 15) * 10 : pose === 'jump' ? -5 : 0;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#e6a13a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-10, -26 - crouch); ctx.lineTo(-13 + stride, -2); ctx.lineTo(-23 + stride, 0);
  ctx.moveTo(13, -26 - crouch); ctx.lineTo(15 - stride, -2); ctx.lineTo(5 - stride, 0);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Body, belly and wing.
  ellipse(ctx, 0, -56 + crouch * 0.3, 38, 42, TURKEY.body);
  ellipse(ctx, 13, -46 + crouch * 0.3, 24, 29, TURKEY.light, null);
  ctx.beginPath();
  ctx.moveTo(-19, -70 + crouch * 0.3);
  ctx.bezierCurveTo(-44, -76, -42, -38, -16, -39);
  ctx.bezierCurveTo(-4, -38, -3, -62, -19, -70);
  ctx.fillStyle = TURKEY.dark;
  ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-32, -63 + i * 8 + crouch * 0.3);
    ctx.quadraticCurveTo(-19, -57 + i * 8 + crouch * 0.3, -13, -61 + i * 8 + crouch * 0.3);
    ctx.strokeStyle = '#e8a46b'; ctx.lineWidth = 2; ctx.stroke();
  }

  // Neck and head.
  const headY = -111 + crouch * 0.45;
  ctx.beginPath();
  ctx.moveTo(14, -70 + crouch * 0.3);
  ctx.bezierCurveTo(16, -94, 22, headY + 8, 30, headY);
  ctx.lineTo(48, headY + 8);
  ctx.bezierCurveTo(36, headY + 22, 29, -78, 22, -58 + crouch * 0.3);
  ctx.closePath();
  ctx.fillStyle = TURKEY.body; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ellipse(ctx, 35, headY, 20, 19, TURKEY.light);
  shape(ctx, [[52, headY - 3], [76, headY + 4], [51, headY + 11]], '#efb443', INK, 2.5);
  ellipse(ctx, 47, headY + 13, 6, 9, TURKEY.wattle, INK, 2);
  ellipse(ctx, 39, headY - 5, 8, 9, '#fffaf0', INK, 2);
  ellipse(ctx, 42, headY - 4, 3.6, 5, INK, null);
  ctx.beginPath();
  ctx.moveTo(29, headY - 13); ctx.lineTo(46, headY - 9);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  // Three little head feathers.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(28 + i * 6, headY - 16);
    ctx.quadraticCurveTo(24 + i * 7, headY - 29, 31 + i * 7, headY - 30);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}

// The pursuer: a lantern-carrying farmer with a deliberately oversized straw hat.
export function drawFarmer(ctx, x, y, mode, t, alpha = 1) {
  const charge = mode === 'charge';
  const stagger = mode === 'distracted' ? Math.sin(t * 6) * 6 : 0;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(charge ? -0.08 : 0);
  ellipse(ctx, 0, 0, 42, 8, 'rgba(42,29,20,0.22)', null);
  const stride = Math.sin(t * 13) * 11;
  ctx.lineCap = 'round';
  ctx.strokeStyle = FARMER.denim; ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-12, -55); ctx.lineTo(-16 + stride, -7); ctx.lineTo(-27 + stride, -3);
  ctx.moveTo(13, -55); ctx.lineTo(17 - stride, -7); ctx.lineTo(5 - stride, -3);
  ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  roundBox(ctx, -32 + stride, -8, 24, 9, 4, '#4a3225');
  roundBox(ctx, 3 - stride, -8, 24, 9, 4, '#4a3225');

  roundBox(ctx, -30, -111, 60, 62, 12, FARMER.shirt);
  ctx.beginPath();
  ctx.moveTo(-8, -111); ctx.lineTo(0, -96); ctx.lineTo(8, -111);
  ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 3; i++) ellipse(ctx, 2, -103 + i * 15, 3, 3, '#f5d47e', INK, 1.5);

  // Lantern arm swings ahead of the farmer.
  const swing = Math.sin(t * 9) * 9 + stagger;
  ctx.strokeStyle = FARMER.shirt; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(20, -101); ctx.lineTo(45 + swing, -75); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ellipse(ctx, 49 + swing, -72, 6, 6, FARMER.skin, INK, 2);
  ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(49 + swing, -72); ctx.lineTo(49 + swing, -52); ctx.stroke();
  roundBox(ctx, 37 + swing, -55, 24, 29, 5, '#6c4b2b', INK, 3);
  roundBox(ctx, 41 + swing, -50, 16, 20, 3, '#ffd972', '#3a2a1c', 2);
  ellipse(ctx, 49 + swing, -40, 5, 6, '#fff6c9', null);

  // Head, face and enormous hat.
  ellipse(ctx, 0, -134, 22, 23, FARMER.skin);
  ellipse(ctx, -8, -137, 3, 4, INK, null);
  ellipse(ctx, 10, -137, 3, 4, INK, null);
  ctx.beginPath();
  ctx.moveTo(-15, -146); ctx.lineTo(-2, -141);
  ctx.moveTo(3, -141); ctx.lineTo(16, -147);
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  ellipse(ctx, 1, -126, 21, 6, '#8b5837', null);
  ctx.beginPath();
  ctx.moveTo(-32, -150); ctx.quadraticCurveTo(-28, -173, 0, -174);
  ctx.quadraticCurveTo(29, -173, 33, -150); ctx.closePath();
  ctx.fillStyle = FARMER.hat; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  roundBox(ctx, -34, -153, 68, 8, 4, FARMER.hat);
  roundBox(ctx, -21, -164, 42, 11, 4, '#a8673e', INK, 2);
  ctx.restore();
}

function drawHay(ctx, x, y, w, h) {
  roundBox(ctx, x, y - h, w, h, 8, '#e0ae5e');
  ctx.strokeStyle = '#a97938'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 5) * i, y - h + 4); ctx.lineTo(x + (w / 5) * i, y - 4); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x + 6, y - h * 0.6); ctx.lineTo(x + w - 6, y - h * 0.6); ctx.stroke();
  roundBox(ctx, x + 4, y - 8, w - 8, 7, 2, '#9c6c34');
}

function drawHurdle(ctx, x, y, w, h) {
  ctx.fillStyle = '#d8aa68'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const bx of [x + 4, x + w - 15]) {
    ctx.beginPath(); ctx.roundRect(bx, y - h, 11, h + 4, 2); ctx.fill(); ctx.stroke();
  }
  roundBox(ctx, x, y - h + 5, w, 10, 2, '#f0c983');
  roundBox(ctx, x, y - h + 32, w, 10, 2, '#f0c983');
}

function drawBeam(ctx, x, y, w, h) {
  ctx.fillStyle = '#7d5335'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillRect(x + 6, y - h - 18, 8, 18);
  ctx.fillRect(x + w - 14, y - h - 18, 8, 18);
  roundBox(ctx, x, y - h, w, h + 12, 4, '#c88c50');
  ctx.fillStyle = '#f3d39a'; ctx.fillRect(x + 7, y - h + 4, w - 14, 3);
}

function drawJar(ctx, x, y, phase) {
  const wobble = Math.sin(phase * 8) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.rotate(wobble);
  roundBox(ctx, -18, -28, 36, 42, 8, '#d6e9d8', INK, 3);
  roundBox(ctx, -20, -36, 40, 10, 3, '#a9623d');
  ctx.fillStyle = '#c55c43'; ctx.fillRect(-14, -8, 28, 17);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-12, -25, 5, 30);
  ctx.restore();
}

function drawKnife(ctx, x, y, angle, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  // A cleaver swinging from a hook: broad blade, bright edge, wooden handle.
  roundBox(ctx, -62, -11, 48, 15, 4, '#79502f');
  shape(ctx, [[-18, -16], [42, -20], [48, 13], [-18, 16]], '#e8eef0', INK, 3);
  ctx.beginPath(); ctx.moveTo(38, -19); ctx.lineTo(46, 12);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
  ellipse(ctx, -14, 0, 5, 5, '#e2b45c', INK, 2);
  ctx.restore();
}

function drawOven(ctx, x, y, hot, t) {
  roundBox(ctx, x - 62, y - 116, 128, 116, 10, '#5b6361');
  roundBox(ctx, x - 52, y - 104, 108, 62, 7, '#2b2f30');
  ctx.fillStyle = hot ? '#f07a35' : '#6d4b38';
  ctx.fillRect(x - 46, y - 98, 96, 50);
  if (hot) {
    for (let i = 0; i < 4; i++) {
      const fx = x - 36 + i * 24;
      const fh = 20 + Math.sin(t * 13 + i) * 9;
      ctx.beginPath();
      ctx.moveTo(fx - 9, y - 48); ctx.quadraticCurveTo(fx, y - 48 - fh, fx + 9, y - 48);
      ctx.fillStyle = '#ffd06a'; ctx.fill();
    }
  }
  roundBox(ctx, x - 56, y - 36, 116, 11, 4, '#a4aaa4');
  for (let i = 0; i < 4; i++) ellipse(ctx, x - 40 + i * 27, y - 21, 4, 4, '#e8bf6b', INK, 1.5);
}

function drawSnare(ctx, x, y) {
  ctx.beginPath(); ctx.ellipse(x, y - 3, 24, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4c3b2c'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 4, 15, Math.PI, 0);
  ctx.strokeStyle = '#c7a86c'; ctx.lineWidth = 4; ctx.stroke();
}

function drawBarrel(ctx, x, y) {
  ctx.save(); ctx.translate(x, y - 25); ctx.rotate(ctx._spin || 0);
  roundBox(ctx, -25, -25, 50, 50, 12, '#b87642');
  ctx.strokeStyle = '#6d4529'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-22, -12); ctx.lineTo(22, -12); ctx.moveTo(-22, 12); ctx.lineTo(22, 12); ctx.stroke();
  ctx.restore();
}

function drawCorn(ctx, x, y, t) {
  const rise = Math.sin(t * 5 + x) * 5;
  ctx.save(); ctx.translate(x, y + rise); ctx.rotate(-0.2);
  shape(ctx, [[-9, -12], [0, -17], [10, -11], [10, 12], [0, 17], [-9, 11]], '#ffd35c', INK, 2);
  ctx.strokeStyle = '#c78e35'; ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 5, -12); ctx.lineTo(i * 5, 13); ctx.stroke(); }
  ctx.restore();
}

function drawFeather(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 4 + x) * 6); ctx.rotate(0.3);
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fff0c2'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 22); ctx.strokeStyle = '#d09c4c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

function drawDecoyCorn(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  const arc = Math.sin(Math.min(1, t) * Math.PI) * 52;
  ctx.translate(0, -arc); ctx.rotate(t * 7);
  drawCorn(ctx, 0, 0, t);
  ctx.restore();
}

// Dispatch one world object to its art routine.
export function drawProp(ctx, prop, t, groundY) {
  const x = prop.x;
  const y = groundY;
  switch (prop.type) {
    case 'hay': drawHay(ctx, x, y, 78, 62); break;
    case 'hurdle': drawHurdle(ctx, x, y, prop.w || 66, prop.h || 54); break;
    case 'beam': drawBeam(ctx, x, y, prop.w || 86, prop.h || 40); break;
    case 'jar': drawJar(ctx, x, y - prop.height, prop.phase + t); break;
    case 'knife': drawKnife(ctx, x, y - prop.height, Math.sin(t * 2.6 + prop.phase) * 0.85 - 0.18); break;
    case 'oven': drawOven(ctx, x, y, prop.hotAt(t), t); break;
    case 'snare': drawSnare(ctx, x, y); break;
    case 'barrel': ctx._spin = -t * 3; drawBarrel(ctx, x, y); ctx._spin = 0; break;
    case 'cabinet': roundBox(ctx, x, y - 96, 64, 96, 5, '#b18a61'); roundBox(ctx, x + 5, y - 88, 54, 80, 3, '#8d6748'); break;
    case 'corn': drawCorn(ctx, x, y - prop.height, t); break;
    case 'feather': drawFeather(ctx, x, y - prop.height, t); break;
    case 'decoy': drawDecoyCorn(ctx, x, y, prop.age); break;
    default: break;
  }
}

// Layered backgrounds, all derived from the act's palette and the camera's parallax offset.
export function drawBackdrop(ctx, act, cameraX, t, width, groundY) {
  const gradient = ctx.createLinearGradient(0, 0, 0, groundY);
  gradient.addColorStop(0, act.skyTop);
  gradient.addColorStop(1, act.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, groundY + 4);

  ctx.save();
  ctx.globalAlpha = 0.75;
  ellipse(ctx, width - 170 - cameraX * 0.02, 128, 72, 72, '#fff3c1', null);
  ctx.restore();

  // Three rows of hills / shelves at different parallax speeds.
  for (let layer = 0; layer < 2; layer++) {
    const speed = layer === 0 ? 0.10 : 0.26;
    const base = groundY - (layer === 0 ? 128 : 62);
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let sx = -100; sx <= width + 160; sx += 160) {
      const wx = sx + ((cameraX * speed) % 160);
      const lift = 34 + Math.sin((wx + layer * 400) * 0.003) * 26;
      ctx.quadraticCurveTo(wx + 80, base - lift, wx + 160, base);
    }
    ctx.lineTo(width, groundY); ctx.closePath();
    ctx.fillStyle = layer === 0 ? act.hillBack : act.hillFront;
    ctx.fill();
  }

  ctx.save();
  ctx.translate(-((cameraX * 0.42) % 320), 0);
  for (let i = -1; i < width / 320 + 2; i++) {
    const wx = i * 320;
    if (act.name === 'FARMYARD') {
      // Barn, fence and an autumn tree.
      shape(ctx, [[wx + 40, groundY - 30], [wx + 40, groundY - 150], [wx + 115, groundY - 205], [wx + 190, groundY - 150], [wx + 190, groundY - 30]], '#a9573f');
      shape(ctx, [[wx + 82, groundY - 30], [wx + 82, groundY - 100], [wx + 148, groundY - 100], [wx + 148, groundY - 30]], '#7a3c31', null);
      ctx.strokeStyle = '#f2d4a2'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(wx + 82, groundY - 100); ctx.lineTo(wx + 148, groundY - 30); ctx.moveTo(wx + 148, groundY - 100); ctx.lineTo(wx + 82, groundY - 30); ctx.stroke();
      ctx.fillStyle = '#6b4b32'; ctx.fillRect(wx + 240, groundY - 120, 12, 120);
      ellipse(ctx, wx + 246, groundY - 150, 56, 45, '#cf8647');
      ellipse(ctx, wx + 210, groundY - 138, 30, 26, '#e0a65b', null);
      ctx.strokeStyle = '#6b4b32'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(wx, groundY - 44); ctx.lineTo(wx + 320, groundY - 44); ctx.moveTo(wx, groundY - 74); ctx.lineTo(wx + 320, groundY - 74); ctx.stroke();
    } else if (act.name === 'PANTRY') {
      ctx.fillStyle = 'rgba(255,244,216,0.16)';
      for (let row = 0; row < 5; row++) ctx.fillRect(0, 150 + row * 82, width + 400, 3);
      for (let col = 0; col < 5; col++) ctx.fillRect(wx + col * 70, 150, 3, groundY - 150);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          roundBox(ctx, wx + 12 + col * 72, 166 + row * 82, 30, 48, 6, row % 2 ? '#c98557' : '#dba96d', '#8a5c40', 2);
        }
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (let row = 0; row < 7; row++) ctx.fillRect(0, 100 + row * 68, width + 400, 3);
      for (let col = 0; col < 7; col++) ctx.fillRect(wx + col * 96, 100, 3, groundY - 100);
      roundBox(ctx, wx + 40, 110, 170, 150, 8, '#9fc3c4', '#4e6767', 5);
      ctx.fillStyle = '#fff4d2'; ctx.fillRect(wx + 50, 120, 150, 130);
      ellipse(ctx, wx + 170, 160, 28, 28, '#fff6c4', null);
      ctx.fillStyle = '#58746f';
      shape(ctx, [[wx + 50, 250], [wx + 115, 176], [wx + 200, 250]], '#58746f', null);
      roundBox(ctx, wx + 240, 130, 50, 22, 4, '#757f7a');
      ctx.strokeStyle = '#4a514f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(wx + 265, 152); ctx.lineTo(wx + 265, 195); ctx.stroke();
    }
  }
  ctx.restore();

  // Ground strip with a warm highlight and scattered texture.
  ctx.fillStyle = act.floor;
  ctx.fillRect(0, groundY, width, VIEW_HEIGHT - groundY);
  ctx.fillStyle = act.floorLine;
  ctx.fillRect(0, groundY, width, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.fillRect(0, groundY + 8, width, 4);
  for (let i = 0; i < 22; i++) {
    const gx = ((i * 97 - cameraX * 0.8) % (width + 120) + width + 120) % (width + 120) - 60;
    ellipse(ctx, gx, groundY + 24 + (i % 4) * 28, 8, 3, 'rgba(60,40,25,0.17)', null);
  }
}

const VIEW_HEIGHT = 720;

export function actFor(x) {
  return ACTS.find((a) => x < a.end) || ACTS[ACTS.length - 1];
}
