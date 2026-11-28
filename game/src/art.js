// Drawing vocabulary for Turkey Trot: ink-outlined primitives and the two
// hand-built actors. Everything is drawn with canvas paths: no images load.

import { PALETTE } from './config.js';

export function rounded(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function label(ctx, text, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "DejaVu Sans", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = '#00000099';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

export function panel(ctx, x, y, w, h, title, fill = PALETTE.panel) {
  rounded(ctx, x + 4, y + 5, w, h, 10);
  ctx.fillStyle = '#0a1014c9';
  ctx.fill();
  rounded(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#e9b55d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#ffffff24';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  if (title) {
    rounded(ctx, x + 10, y - 1, Math.max(78, title.length * 8.1 + 20), 23, 5);
    ctx.fillStyle = '#8d3c22';
    ctx.fill();
    ctx.strokeStyle = '#f1b853';
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, title, x + 19, y + 11, 12, '#fff1cd');
  }
}

export function meter(ctx, x, y, w, h, value, color, back = '#10191e') {
  rounded(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  ctx.strokeStyle = '#ffffff30';
  ctx.lineWidth = 1;
  ctx.stroke();
  const width = Math.max(0, Math.min(1, value)) * (w - 4);
  if (width > 0) {
    rounded(ctx, x + 2, y + 2, width, h - 4, (h - 4) / 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = '#ffffff44';
    ctx.fillRect(x + 4, y + 3, Math.max(0, width - 4), Math.max(1, (h - 6) / 3));
  }
}

export function drawStars(ctx, x, y, count, color = '#ffe9a1') {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 24, y + Math.sin(a) * 24, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSpeech(ctx, x, y, text, color = '#fff6dc') {
  ctx.save();
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 24;
  rounded(ctx, x - w / 2 + 3, y - 14, w, 30, 9);
  ctx.fillStyle = '#00000066';
  ctx.fill();
  rounded(ctx, x - w / 2, y - 17, w, 30, 9);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#9b572e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 12); ctx.lineTo(x + 5, y + 12); ctx.lineTo(x, y + 21);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  label(ctx, text, x, y - 2, 14, '#5a321c', 'center');
  ctx.restore();
}

// The turkey has a fan tail, a blue neck scarf and running feet, so it stays
// recognisable even when the whole contact sheet is shrunk to a thumbnail.
export function drawTurkey(ctx, turkey, time) {
  const { x, y, facing, hidden, invulnerable } = turkey;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#00000055';
  ctx.beginPath(); ctx.ellipse(0, 14, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  const angle = Math.atan2(facing.y, facing.x);
  ctx.rotate(angle);
  if (invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const stride = Math.sin(time * 13) * (turkey.moving ? 4.2 : 0.9);
  ctx.translate(0, stride * 0.4);

  // Tail fan: seven inked feathers with cream tips.
  const fan = ['#633321', '#7b4026', '#9a5529', '#b56b2e', '#9a5529', '#7b4026', '#633321'];
  for (let i = -3; i <= 3; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.24);
    ctx.fillStyle = fan[i + 3];
    ctx.beginPath(); ctx.ellipse(-19, 0, 21, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2117'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#f4ce7c';
    ctx.beginPath(); ctx.ellipse(-35, 0, 5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = '#e5a95b99';
    ctx.beginPath(); ctx.moveTo(-30, -1); ctx.lineTo(-14, -1); ctx.stroke();
    ctx.restore();
  }

  // Legs and three-toed feet alternate with the stride.
  ctx.strokeStyle = '#d98b36'; ctx.lineWidth = 3;
  for (const leg of [-1, 1]) {
    const swing = stride * leg;
    ctx.beginPath(); ctx.moveTo(leg * 6, 8); ctx.lineTo(leg * 6 + swing, 17); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(leg * 6 + swing, 17); ctx.lineTo(leg * 6 + swing + 6, 20);
    ctx.moveTo(leg * 6 + swing, 17); ctx.lineTo(leg * 6 + swing + 1, 22);
    ctx.moveTo(leg * 6 + swing, 17); ctx.lineTo(leg * 6 + swing - 5, 20);
    ctx.stroke();
  }

  ctx.fillStyle = '#8b4c2d';
  ctx.beginPath(); ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d2418'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#b06b36';
  ctx.beginPath(); ctx.ellipse(4, -4, 13, 10, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8b56a'; ctx.lineWidth = 1.4;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath(); ctx.moveTo(-8, i * 5); ctx.quadraticCurveTo(2, i * 5 - 3, 11, i * 4); ctx.stroke();
  }
  ctx.fillStyle = '#754026';
  ctx.beginPath(); ctx.ellipse(1, 3, 8, 5, 0.2, 0, Math.PI * 2); ctx.fill();

  // Neck, head, beak and wattle.
  ctx.fillStyle = '#a45f30';
  ctx.beginPath(); ctx.ellipse(12, -7, 7, 10, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d2418'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#b96d35';
  ctx.beginPath(); ctx.ellipse(15, -12, 8, 8.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f2b840';
  ctx.beginPath(); ctx.moveTo(21, -13); ctx.lineTo(31, -10); ctx.lineTo(21, -7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8b5420'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#cf3c2e';
  ctx.beginPath(); ctx.ellipse(16, -19, 3, 5.5, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20, -3, 3.5, 5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath(); ctx.arc(18, -13, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#201913';
  ctx.beginPath(); ctx.arc(19, -13, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#422418'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(15, -18); ctx.lineTo(21, -17); ctx.stroke();

  // The little blue scarf is the turkey's escaping-outfit signature.
  ctx.fillStyle = '#397f92';
  ctx.beginPath(); ctx.moveTo(7, -3); ctx.lineTo(15, 0); ctx.lineTo(11, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1d4c5b'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();

  if (hidden) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    drawHayBale(ctx, x, y, time);
    ctx.restore();
    label(ctx, 'HIDDEN', x, y - 34, 11, '#fff0bc', 'center');
  }
}

// The farmer carries a swinging lantern and, when chasing, a pitchfork.
export function drawFarmer(ctx, farmer, time) {
  const { x, y, facing } = farmer;
  const chasing = farmer.state === 'CHASE';
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#00000055';
  ctx.beginPath(); ctx.ellipse(0, 16, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (chasing) {
    ctx.strokeStyle = '#ff6741cc';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -10, 27 + Math.sin(time * 9) * 2, 0, Math.PI * 2); ctx.stroke();
  }
  const flip = facing.x < -0.1 ? -1 : 1;
  ctx.scale(flip, 1);

  if (chasing) {
    ctx.save();
    ctx.translate(-16, -20); ctx.rotate(-0.5);
    ctx.strokeStyle = '#7b5a3d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -34); ctx.stroke();
    ctx.strokeStyle = '#bac4c4'; ctx.lineWidth = 2.5;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath(); ctx.moveTo(dx, -30); ctx.lineTo(dx, -50); ctx.stroke();
    }
    ctx.restore();
  }

  ctx.fillStyle = '#2f4055';
  rounded(ctx, -16, -6, 12, 22, 4); ctx.fill();
  rounded(ctx, 4, -6, 12, 22, 4); ctx.fill();
  ctx.strokeStyle = '#1b2533'; ctx.lineWidth = 2;
  rounded(ctx, -17, 12, 15, 7, 3); ctx.fill(); ctx.stroke();
  rounded(ctx, 3, 12, 15, 7, 3); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#8d3f2e';
  rounded(ctx, -18, -27, 36, 28, 8); ctx.fill();
  ctx.strokeStyle = '#3a201b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#4d6d84';
  rounded(ctx, -12, -24, 24, 25, 5); ctx.fill();
  ctx.strokeStyle = '#d9c190'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-9, -22); ctx.lineTo(-9, -3); ctx.moveTo(9, -22); ctx.lineTo(9, -3); ctx.stroke();
  ctx.fillStyle = '#c08a57';
  rounded(ctx, -24, -23, 9, 20, 4); ctx.fill();
  rounded(ctx, 15, -23, 9, 20, 4); ctx.fill();

  ctx.fillStyle = '#c98f59';
  ctx.beginPath(); ctx.arc(0, -37, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a2e20'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#e4e0d0';
  ctx.beginPath(); ctx.ellipse(0, -31, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b281d';
  ctx.beginPath(); ctx.ellipse(0, -33, 6, 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a2e20'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-9, -42); ctx.lineTo(-3, -40);
  ctx.moveTo(3, -40); ctx.lineTo(9, -42);
  ctx.stroke();
  ctx.fillStyle = '#1c1a18';
  ctx.beginPath(); ctx.arc(-5, -38, 1.5, 0, Math.PI * 2); ctx.arc(5, -38, 1.5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#d6ab5e';
  ctx.beginPath(); ctx.ellipse(0, -50, 23, 6, 0, 0, Math.PI * 2); ctx.fill();
  rounded(ctx, -15, -62, 30, 15, 5); ctx.fill();
  ctx.strokeStyle = '#71502c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-15, -48); ctx.lineTo(15, -62); ctx.moveTo(15, -48); ctx.lineTo(-15, -62); ctx.stroke();
  ctx.fillStyle = '#8f3d2a';
  ctx.fillRect(-14, -55, 28, 4);

  // Swinging lantern in the forward hand.
  const swing = Math.sin(time * 6) * 4;
  ctx.strokeStyle = '#3b2a1d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(21, -16); ctx.lineTo(27 + swing, -10); ctx.stroke();
  ctx.fillStyle = '#ffdf8b';
  ctx.beginPath(); ctx.arc(28 + swing, -6, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6c4a28'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();

  ctx.globalAlpha = 0.18;
  const lamp = ctx.createRadialGradient(farmer.x + flip * 28, farmer.y - 6, 2, farmer.x + flip * 28, farmer.y - 6, 52);
  lamp.addColorStop(0, '#ffdc83');
  lamp.addColorStop(1, '#00000000');
  ctx.fillStyle = lamp;
  ctx.beginPath(); ctx.arc(farmer.x + flip * 28, farmer.y - 6, 52, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}
