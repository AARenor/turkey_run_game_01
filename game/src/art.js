// Original paper-cut cast: a feathered hero, a lantern farmer and picnic props.
import { PALETTE as P } from './config.js';

export function rounded(ctx, x, y, w, h, radius = 12) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke = null, lineWidth = 3, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

export function label(ctx, text, x, y, size = 20, color = P.cream, align = 'left', weight = '700', family = '"Trebuchet MS", sans-serif') {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function panel(ctx, x, y, w, h, fill = '#211c25e8', stroke = '#f4c47788', radius = 14) {
  rounded(ctx, x + 4, y + 6, w, h, radius);
  ctx.fillStyle = '#00000038'; ctx.fill();
  rounded(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function drawFeather(ctx, x, y, scale = 1, color = P.gold, angle = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 19);
  ctx.bezierCurveTo(-17, 7, -14, -17, 1, -24);
  ctx.bezierCurveTo(18, -10, 15, 10, 0, 19);
  ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 21); ctx.lineTo(1, -15);
  ctx.strokeStyle = '#fff0c0aa'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

export function drawCranberry(ctx, x, y, scale = 1, glow = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (glow) {
    const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 30);
    g.addColorStop(0, '#ffcf6988'); g.addColorStop(1, '#ffcf6900');
    ctx.fillStyle = g; ctx.fillRect(-30, -30, 60, 60);
  }
  ellipse(ctx, -5, 2, 8, 10, '#b93439', P.ink, 2);
  ellipse(ctx, 6, 2, 8, 10, '#d94a43', P.ink, 2);
  ctx.fillStyle = '#5d7c4a';
  ctx.beginPath(); ctx.moveTo(-1, -7); ctx.quadraticCurveTo(-14, -17, -10, -7); ctx.quadraticCurveTo(-2, -3, -1, -7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1, -7); ctx.quadraticCurveTo(12, -17, 10, -5); ctx.quadraticCurveTo(3, -2, 1, -7); ctx.fill();
  ellipse(ctx, -7, -1, 2, 3, '#ff9a7755');
  ctx.restore();
}

export function drawKernel(ctx, x, y, scale = 1, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, -12); ctx.quadraticCurveTo(12, -3, 8, 8); ctx.quadraticCurveTo(0, 15, -8, 8); ctx.quadraticCurveTo(-12, -3, 0, -12);
  ctx.fillStyle = P.gold; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = '#fff0a8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(3, 8); ctx.stroke();
  ctx.fillStyle = '#7b874e';
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(13, -24, 15, -11); ctx.quadraticCurveTo(8, -6, 0, -10); ctx.fill();
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 0, 2, 31, 25, '#cf6935', P.ink, 3);
  ellipse(ctx, -12, 2, 15, 24, '#e4833d', '#9c492c', 1.5);
  ellipse(ctx, 12, 2, 15, 24, '#b95731', '#9c492c', 1.5);
  ctx.strokeStyle = '#5c6c3f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(4, -34, 15, -33); ctx.stroke();
  ctx.restore();
}

export function drawTurkey(ctx, x, y, scale = 1, pose = 'run', time = 0, facing = 1, alpha = 1) {
  const phase = time * (pose === 'run' ? 15 : 4);
  const slide = pose === 'slide';
  const jump = pose === 'jump';
  const caught = pose === 'caught';
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  if (slide) { ctx.translate(0, -4); ctx.rotate(-0.09); }
  const ink = '#2b2025';
  const bodyY = slide ? -28 : (jump ? -47 : -49);
  const bodyRx = slide ? 49 : 39;
  const bodyRy = slide ? 24 : 32;

  // Tail fan: five individually outlined feathers.
  if (!slide) {
    const fan = [-1.2, -0.65, -0.12, 0.42, 0.9];
    fan.forEach((angle, index) => {
      ctx.save(); ctx.translate(-27, bodyY + 2); ctx.rotate(angle);
      ellipse(ctx, -9, -20, 14, 30, ['#6d3f32', '#8d4b35', '#b76139', '#d48347', '#e0a258'][index], ink, 3);
      ctx.strokeStyle = '#f4c47a88'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-9, -43); ctx.lineTo(-9, -4); ctx.stroke();
      ctx.restore();
    });
  }

  // Legs and feet.
  ctx.strokeStyle = '#d8943e'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const legSwing = pose === 'run' ? Math.sin(phase) * 13 : (jump ? 9 : 0);
  ctx.beginPath();
  if (slide) {
    ctx.moveTo(-25, -18); ctx.lineTo(-48, -8); ctx.lineTo(-59, -4);
    ctx.moveTo(7, -18); ctx.lineTo(25, -7); ctx.lineTo(40, -5);
  } else {
    ctx.moveTo(-11, -24); ctx.lineTo(-16 + legSwing, -5); ctx.lineTo(-27 + legSwing, 0);
    ctx.moveTo(12, -24); ctx.lineTo(16 - legSwing, -5); ctx.lineTo(28 - legSwing, 0);
  }
  ctx.stroke();

  // Round body, layered wing, neck and expressive head.
  ellipse(ctx, 0, bodyY, bodyRx, bodyRy, '#8d5037', ink, 3.5);
  ellipse(ctx, -7, bodyY - 8, bodyRx * 0.68, bodyRy * 0.58, '#a9633f', null, 0, -0.15);
  ellipse(ctx, 10, bodyY - 3, 23, 20, '#6d4033', ink, 2.5, -0.25);
  ctx.strokeStyle = '#c88751'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.arc(8, bodyY - 3, 8 + i * 4, -1.1, 0.9); ctx.stroke();
  }
  if (!slide) {
    ctx.strokeStyle = '#9f5b3b'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(19, bodyY - 14); ctx.quadraticCurveTo(28, bodyY - 46, 34, bodyY - 59); ctx.stroke();
    ellipse(ctx, 35, bodyY - 65, 21, 22, '#b96c44', ink, 3);
    ellipse(ctx, 42, bodyY - 71, 12, 14, '#cf8551', null, 0);
    ctx.fillStyle = '#e4a33e';
    ctx.beginPath(); ctx.moveTo(51, bodyY - 67); ctx.lineTo(70, bodyY - 59); ctx.lineTo(50, bodyY - 55); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.stroke();
    ellipse(ctx, 43, bodyY - 73, 5.5, 7, P.white, ink, 2);
    ellipse(ctx, 45, bodyY - 73, 2.5, 3.5, ink);
    ctx.fillStyle = '#d34d42';
    ctx.beginPath(); ctx.moveTo(48, bodyY - 58); ctx.quadraticCurveTo(57, bodyY - 41, 47, bodyY - 44); ctx.quadraticCurveTo(43, bodyY - 50, 48, bodyY - 58); ctx.fill();
  } else {
    ellipse(ctx, 34, bodyY - 10, 22, 19, '#b96c44', ink, 3);
    ellipse(ctx, 43, bodyY - 14, 5, 6, P.white, ink, 2);
    ellipse(ctx, 45, bodyY - 14, 2.2, 3, ink);
    ctx.fillStyle = '#e4a33e';
    ctx.beginPath(); ctx.moveTo(51, bodyY - 9); ctx.lineTo(69, bodyY - 4); ctx.lineTo(51, bodyY - 2); ctx.closePath(); ctx.fill();
  }

  // Tiny feather tufts and highlight specks keep the silhouette storybook-like.
  ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (!slide) {
    ctx.beginPath(); ctx.moveTo(26, bodyY - 83); ctx.lineTo(22, bodyY - 94); ctx.moveTo(31, bodyY - 84); ctx.lineTo(33, bodyY - 95); ctx.stroke();
  }
  ellipse(ctx, -12, bodyY - 16, 3, 2, '#e2aa6a66');
  if (caught) {
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(38, bodyY - 80); ctx.lineTo(48, bodyY - 70); ctx.moveTo(48, bodyY - 80); ctx.lineTo(38, bodyY - 70); ctx.stroke();
  }
  ctx.restore();
}

export function drawFarmer(ctx, x, y, scale = 1, pose = 'run', time = 0, facing = 1, alpha = 1) {
  const phase = time * 11;
  const leg = pose === 'run' ? Math.sin(phase) * 18 : 0;
  const arm = pose === 'reach' ? -1.2 : Math.sin(phase + 1) * 0.25;
  const ink = '#241d25';
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale * facing, scale);

  // Boots and dungarees.
  ctx.strokeStyle = ink; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -55); ctx.lineTo(-18 + leg, -9); ctx.moveTo(16, -55); ctx.lineTo(19 - leg, -9); ctx.stroke();
  ctx.strokeStyle = '#432f2b'; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(-18 + leg, -8); ctx.lineTo(-31 + leg, -3); ctx.moveTo(19 - leg, -8); ctx.lineTo(32 - leg, -3); ctx.stroke();

  rounded(ctx, -35, -116, 70, 73, 18); ctx.fillStyle = '#35525b'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
  rounded(ctx, -41, -126, 82, 62, 21); ctx.fillStyle = '#a44436'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#d06a47'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-23, -121); ctx.lineTo(-23, -77); ctx.moveTo(23, -121); ctx.lineTo(23, -77); ctx.stroke();
  ctx.strokeStyle = '#39505a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-31, -103); ctx.lineTo(-22, -77); ctx.moveTo(31, -103); ctx.lineTo(22, -77); ctx.stroke();
  ellipse(ctx, 0, -96, 5, 5, P.gold, ink, 2);
  ellipse(ctx, -21, -98, 4, 4, P.gold, ink, 1.5);
  ellipse(ctx, 21, -98, 4, 4, P.gold, ink, 1.5);

  // Head, beard and straw hat.
  ellipse(ctx, 0, -154, 30, 34, '#d99a68', ink, 3);
  ctx.fillStyle = '#704535';
  ctx.beginPath(); ctx.moveTo(-29, -151); ctx.quadraticCurveTo(-23, -119, 4, -127); ctx.quadraticCurveTo(30, -123, 30, -148); ctx.quadraticCurveTo(12, -139, -29, -151); ctx.fill();
  ellipse(ctx, 19, -158, 4, 5, P.white, ink, 1.5); ellipse(ctx, 20, -158, 2, 3, ink);
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(13, -170); ctx.lineTo(25, -174); ctx.stroke();
  ellipse(ctx, 31, -149, 10, 7, '#d99a68', ink, 2);
  ellipse(ctx, 0, -187, 49, 11, '#d5a955', ink, 3);
  ctx.beginPath(); ctx.moveTo(-29, -187); ctx.quadraticCurveTo(-22, -220, 2, -218); ctx.quadraticCurveTo(28, -216, 31, -187); ctx.closePath();
  ctx.fillStyle = '#e6bf69'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#a74535'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-26, -193); ctx.lineTo(27, -193); ctx.stroke();

  // Reaching arm and glowing lantern.
  ctx.strokeStyle = '#a44436'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(29, -116); ctx.lineTo(63, -128 + arm * 24); ctx.stroke();
  ellipse(ctx, 67, -127 + arm * 24, 11, 11, '#d99a68', ink, 2.5);
  ctx.strokeStyle = ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(69, -120 + arm * 24); ctx.lineTo(75, -87 + arm * 24); ctx.stroke();
  const lx = 75; const ly = -77 + arm * 24;
  const glow = ctx.createRadialGradient(lx, ly, 3, lx, ly, 48);
  glow.addColorStop(0, '#ffd66b99'); glow.addColorStop(1, '#ffd66b00');
  ctx.fillStyle = glow; ctx.fillRect(lx - 48, ly - 48, 96, 96);
  rounded(ctx, lx - 13, ly - 14, 26, 32, 5); ctx.fillStyle = '#ffc34f'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lx, ly - 14, 9, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#fff0a2'; ctx.fillRect(lx - 5, ly - 5, 10, 16);
  ctx.restore();
}

export function drawSpeech(ctx, text, x, y, width = 220, color = P.cream) {
  panel(ctx, x - width / 2, y - 24, width, 48, '#211b25ed', '#f5c56e', 12);
  ctx.fillStyle = '#211b25';
  ctx.beginPath(); ctx.moveTo(x - 9, y + 23); ctx.lineTo(x + 2, y + 35); ctx.lineTo(x + 11, y + 23); ctx.fill();
  label(ctx, text, x, y, 18, color, 'center', '800');
}

export function drawButton(ctx, rect, title, subtitle = '', hovered = false, primary = true) {
  ctx.save();
  rounded(ctx, rect.x + 5, rect.y + 7, rect.w, rect.h, 14);
  ctx.fillStyle = '#100d1499'; ctx.fill();
  rounded(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fillStyle = hovered ? '#ffd67e' : (primary ? P.gold : '#efe0bf');
  ctx.fill();
  ctx.strokeStyle = primary ? '#fff0ba' : '#8f7657'; ctx.lineWidth = 3; ctx.stroke();
  label(ctx, title, rect.x + rect.w / 2, rect.y + (subtitle ? 27 : rect.h / 2), 24, P.ink, 'center', '900');
  if (subtitle) label(ctx, subtitle, rect.x + rect.w / 2, rect.y + 51, 13, '#69462d', 'center', '700');
  ctx.restore();
}

export function drawCheck(ctx, x, y, done, size = 12) {
  rounded(ctx, x, y, size, size, 3);
  ctx.fillStyle = done ? '#739153' : '#493a3c'; ctx.fill();
  ctx.strokeStyle = done ? '#c5d69a' : '#826b5f'; ctx.lineWidth = 1.5; ctx.stroke();
  if (done) {
    ctx.strokeStyle = '#fff1cf'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x + 2.5, y + 6); ctx.lineTo(x + 5, y + 9); ctx.lineTo(x + 10, y + 3); ctx.stroke();
  }
}
