// Drawing vocabulary for Gobble Gone: round panels, autumn textures and the
// hand-built turkey, farmer, oven and knife sprites. No images are loaded.

import { ARENA, PALETTE } from './config.js';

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
  ctx.shadowColor = '#00000088';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

export function panel(ctx, x, y, w, h, title, fill = PALETTE.panel) {
  rounded(ctx, x + 3, y + 4, w, h, 11);
  ctx.fillStyle = '#0d1316cc';
  ctx.fill();
  rounded(ctx, x, y, w, h, 11);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#e5ae54';
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#ffffff26';
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  if (title) {
    rounded(ctx, x + 10, y - 1, Math.max(70, title.length * 8.5 + 18), 23, 5);
    ctx.fillStyle = '#8e4127';
    ctx.fill();
    ctx.strokeStyle = '#f0b348';
    ctx.stroke();
    label(ctx, title, x + 19, y + 11, 12, '#fff0cb');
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

export function drawGround(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA.h);
  g.addColorStop(0, stage.name === 'KITCHEN' ? '#9a8d7d' : stage.name === 'BARN' ? '#8d6244' : '#8fa060');
  g.addColorStop(1, stage.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ARENA.w, ARENA.h);

  if (stage.name === 'KITCHEN') {
    ctx.fillStyle = '#00000018';
    for (let yy = 0; yy < ARENA.h; yy += 48) {
      for (let xx = (yy / 48) % 2 ? 24 : 0; xx < ARENA.w; xx += 48) ctx.fillRect(xx, yy, 48, 48);
    }
    ctx.strokeStyle = '#ffffff12';
    ctx.lineWidth = 1;
    for (let xx = 0; xx < ARENA.w; xx += 48) { ctx.beginPath(); ctx.moveTo(xx, 0); ctx.lineTo(xx, ARENA.h); ctx.stroke(); }
  } else if (stage.name === 'BARN') {
    ctx.strokeStyle = '#3c241a55';
    ctx.lineWidth = 3;
    for (let yy = 22; yy < ARENA.h; yy += 34) {
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(ARENA.w, yy); ctx.stroke();
    }
    for (let xx = 30; xx < ARENA.w; xx += 66) {
      ctx.fillStyle = '#5c3a2866';
      ctx.fillRect(xx, 0, 5, ARENA.h);
    }
  } else {
    for (let i = 0; i < 60; i += 1) {
      const xx = (i * 97) % ARENA.w;
      const yy = (i * 61) % ARENA.h;
      ctx.strokeStyle = i % 3 ? '#ffffff1c' : '#3d542a33';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 5, yy - 6); ctx.stroke();
    }
  }

  // Soft sunlight and corner vignette keep the centre of the scene readable.
  const glow = ctx.createRadialGradient(380, 140, 20, 380, 260, 420);
  glow.addColorStop(0, '#ffe7ae40');
  glow.addColorStop(1, '#00000000');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, ARENA.w, ARENA.h);
  const vignette = ctx.createRadialGradient(ARENA.w / 2, ARENA.h / 2, 170, ARENA.w / 2, ARENA.h / 2, 380);
  vignette.addColorStop(0, '#00000000');
  vignette.addColorStop(1, '#00000055');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, ARENA.w, ARENA.h);
}

export function drawFence(ctx) {
  ctx.strokeStyle = '#6b4429';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(6, 20); ctx.lineTo(ARENA.w - 6, 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, 55); ctx.lineTo(ARENA.w - 6, 55); ctx.stroke();
  ctx.lineWidth = 9;
  for (let x = 24; x < ARENA.w; x += 74) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 72); ctx.stroke();
  }
}

export function drawHayBale(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#00000044';
  ctx.beginPath(); ctx.ellipse(0, 17, 29, 9, 0, 0, Math.PI * 2); ctx.fill();
  rounded(ctx, -28, -18, 56, 36, 9);
  ctx.fillStyle = '#d3a94f';
  ctx.fill();
  ctx.strokeStyle = '#79562a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#f4d98a99';
  ctx.lineWidth = 2;
  for (let i = -20; i < 24; i += 9) {
    ctx.beginPath(); ctx.moveTo(-25, i); ctx.lineTo(25, i); ctx.stroke();
  }
  ctx.strokeStyle = '#8e6a36';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-18, -17); ctx.lineTo(-18, 17); ctx.moveTo(18, -17); ctx.lineTo(18, 17); ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, x, y, time) {
  const bob = Math.sin(time * 3 + x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#00000044';
  ctx.beginPath(); ctx.ellipse(0, 15, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(-0.35);
  rounded(ctx, -6, -16, 12, 30, 6);
  ctx.fillStyle = '#f8c943';
  ctx.fill();
  ctx.strokeStyle = '#a86b23';
  ctx.lineWidth = 1.5;
  for (let i = -11; i < 14; i += 5) {
    ctx.beginPath(); ctx.moveTo(-5, i); ctx.lineTo(5, i); ctx.stroke();
  }
  ctx.fillStyle = '#69a24d';
  ctx.beginPath(); ctx.ellipse(-8, 15, 6, 3, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawExit(ctx, exit, open, stageName, time) {
  const { x, y, w, h } = exit;
  ctx.save();
  ctx.fillStyle = '#00000055';
  ctx.fillRect(x + 3, y + 5, w, h);
  rounded(ctx, x, y, w, h, 5);
  ctx.fillStyle = open ? '#ffe2a0' : '#41342a';
  ctx.fill();
  ctx.strokeStyle = '#e0aa52';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#805b36';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + 3, y + (h / 4) * i); ctx.lineTo(x + w - 3, y + (h / 4) * i); ctx.stroke();
  }
  ctx.fillStyle = open ? '#2e7a4a' : '#7d3b2e';
  ctx.beginPath(); ctx.arc(x + w - 6, y + h / 2, 3, 0, Math.PI * 2); ctx.fill();
  label(ctx, stageName === 'KITCHEN' ? 'CAT FLAP' : 'EXIT', x + w / 2, y - 13, 11, open ? '#fff4d3' : '#d8bd91', 'center');
  if (open) {
    ctx.globalAlpha = 0.4 + 0.25 * Math.sin(time * 5);
    ctx.strokeStyle = '#fff2b5';
    ctx.lineWidth = 3;
    rounded(ctx, x - 5, y - 5, w + 10, h + 10, 7);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawOven(ctx, oven, time) {
  const { x, y, w, h } = oven;
  ctx.save();
  ctx.fillStyle = '#00000055';
  ctx.fillRect(x + 5, y + 7, w, h);
  rounded(ctx, x, y, w, h, 12);
  ctx.fillStyle = '#485357';
  ctx.fill();
  ctx.strokeStyle = '#d5a765';
  ctx.lineWidth = 3;
  ctx.stroke();
  rounded(ctx, x + 12, y + 30, w - 24, h - 42, 8);
  const heat = ctx.createRadialGradient(x + w / 2, y + h - 15, 4, x + w / 2, y + h - 15, w / 2);
  heat.addColorStop(0, '#fff0a8');
  heat.addColorStop(0.45, '#ff8a2b');
  heat.addColorStop(1, '#8c2c14');
  ctx.fillStyle = heat;
  ctx.fill();
  ctx.strokeStyle = '#2b2724';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.globalAlpha = 0.32 + 0.18 * Math.sin(time * 4);
  ctx.fillStyle = '#ffd36f';
  for (let i = 0; i < 4; i += 1) {
    const px = x + 28 + i * 38;
    ctx.beginPath();
    ctx.ellipse(px, y + 12 - ((time * 22 + i * 17) % 26), 5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  label(ctx, 'OVEN', x + w / 2, y - 11, 12, '#ffe3a8', 'center');
  label(ctx, 'HOT!', x + w / 2, y + 62, 13, '#fff0b5', 'center');
  ctx.restore();
}

export function knifePoint(knife, time) {
  const angle = Math.sin(time * knife.speed + knife.phase) * 0.95;
  return {
    x: knife.anchorX + Math.sin(angle) * knife.length,
    y: knife.anchorY + Math.cos(angle) * knife.length,
    angle,
  };
}

export function drawKnife(ctx, knife, time) {
  const angle = Math.sin(time * knife.speed + knife.phase) * 0.95;
  const px = knife.anchorX + Math.sin(angle) * knife.length;
  const py = knife.anchorY + Math.cos(angle) * knife.length;
  ctx.save();
  ctx.strokeStyle = '#ffffff26';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 7]);
  ctx.beginPath(); ctx.arc(knife.anchorX, knife.anchorY, knife.length, Math.PI / 2 - 1, Math.PI / 2 + 1); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#7d6449';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(knife.anchorX, knife.anchorY); ctx.lineTo(px, py); ctx.stroke();
  ctx.translate(px, py);
  ctx.rotate(-angle);
  ctx.fillStyle = '#3b2c24';
  rounded(ctx, -8, -4, 16, 25, 4); ctx.fill();
  ctx.fillStyle = '#e2edf0';
  ctx.beginPath();
  ctx.moveTo(-17, 20); ctx.lineTo(17, 20); ctx.lineTo(8, 92); ctx.lineTo(-8, 92); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffffcc';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-9, 24); ctx.lineTo(-5, 86); ctx.stroke();
  ctx.restore();
  const tipX = px + Math.sin(angle) * 70;
  const tipY = py + Math.cos(angle) * 70;
  label(ctx, 'KNIFE', tipX, tipY + 12, 11, '#ffe1c0', 'center');
  return { x: tipX, y: tipY, angle };
}

export function drawFarmer(ctx, farmer, time) {
  const { x, y, facing } = farmer;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#00000055';
  ctx.beginPath(); ctx.ellipse(0, 16, 21, 7, 0, 0, Math.PI * 2); ctx.fill();

  if (farmer.state === 'CHASE') {
    ctx.strokeStyle = '#ff6a3dcc';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -10, 26 + Math.sin(time * 9) * 2, 0, Math.PI * 2); ctx.stroke();
  }
  const flip = facing.x < -0.1 ? -1 : 1;
  ctx.scale(flip, 1);
  ctx.fillStyle = '#3a4a62';
  rounded(ctx, -15, -3, 12, 20, 4); ctx.fill();
  rounded(ctx, 3, -3, 12, 20, 4); ctx.fill();
  ctx.fillStyle = '#7e3729';
  rounded(ctx, -17, -24, 34, 28, 8); ctx.fill();
  ctx.fillStyle = '#33566e';
  rounded(ctx, -12, -20, 24, 25, 5); ctx.fill();
  ctx.fillStyle = '#c38b56';
  ctx.beginPath(); ctx.arc(0, -34, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b3f2a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -34, 12, -0.4, Math.PI + 0.4); ctx.stroke();
  ctx.fillStyle = '#312319';
  ctx.beginPath(); ctx.ellipse(0, -30, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9ae60';
  ctx.beginPath(); ctx.ellipse(0, -46, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  rounded(ctx, -14, -58, 28, 14, 5); ctx.fill();
  ctx.strokeStyle = '#8c6234';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-11, -47); ctx.lineTo(11, -56); ctx.moveTo(11, -47); ctx.lineTo(-11, -56); ctx.stroke();
  ctx.fillStyle = '#ffdf8d';
  ctx.beginPath(); ctx.arc(19, -16, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Lantern glow marks the farmer's position even when the turkey hides.
  ctx.globalAlpha = 0.16;
  const lamp = ctx.createRadialGradient(farmer.x + flip * 20, farmer.y - 16, 2, farmer.x + flip * 20, farmer.y - 16, 46);
  lamp.addColorStop(0, '#ffdc83');
  lamp.addColorStop(1, '#00000000');
  ctx.fillStyle = lamp;
  ctx.beginPath(); ctx.arc(farmer.x + flip * 20, farmer.y - 16, 46, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawTurkey(ctx, turkey, time) {
  const { x, y, facing, hidden, invulnerable } = turkey;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#00000055';
  ctx.beginPath(); ctx.ellipse(0, 14, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  const angle = Math.atan2(facing.y, facing.x);
  ctx.rotate(angle);
  if (invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const bob = Math.sin(time * 12) * (turkey.moving ? 1.6 : 0.5);
  ctx.translate(0, bob);

  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.fillStyle = ['#7c432b', '#a35b31', '#cf8439', '#8d4d2d', '#6f3d29'][i + 2];
    ctx.beginPath(); ctx.ellipse(-16, 0, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0c06a';
    ctx.beginPath(); ctx.ellipse(-27, 0, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#8d4e2d';
  ctx.beginPath(); ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a86635';
  ctx.beginPath(); ctx.ellipse(5, -3, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5b3222';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(2, 1, 11, 0.5, 2.4); ctx.stroke();
  ctx.fillStyle = '#a86635';
  ctx.beginPath(); ctx.ellipse(12, -8, 7, 9, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a24c';
  ctx.beginPath(); ctx.moveTo(18, -10); ctx.lineTo(27, -7); ctx.lineTo(18, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8352b';
  ctx.beginPath(); ctx.ellipse(12, -16, 3, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(17, -2, 4, 6, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6de';
  ctx.beginPath(); ctx.arc(15, -10, 2.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1b1a17';
  ctx.beginPath(); ctx.arc(16, -10, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d18b3b';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-1, 13); ctx.lineTo(-3, 18); ctx.moveTo(6, 12); ctx.lineTo(8, 18); ctx.stroke();
  ctx.restore();
  if (hidden) {
    ctx.save();
    ctx.globalAlpha = 0.86;
    drawHayBale(ctx, x, y, time);
    ctx.restore();
    label(ctx, 'HIDDEN', x, y - 32, 11, '#fff0bc', 'center');
  }
}

export function drawSpeech(ctx, x, y, text, color = '#fff6dc') {
  ctx.save();
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 22;
  rounded(ctx, x - w / 2, y - 17, w, 30, 9);
  ctx.fillStyle = '#fff4d8';
  ctx.fill();
  ctx.strokeStyle = '#ab6235';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y + 12); ctx.lineTo(x + 4, y + 12); ctx.lineTo(x, y + 20); ctx.closePath();
  ctx.fill();
  ctx.stroke();
  label(ctx, text, x, y - 2, 14, '#59341e', 'center');
  ctx.restore();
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
