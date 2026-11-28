// Farm and kitchen props: hiding hay, corn kernels, exits, the oven and the
// swinging carving knife. Drawing them here keeps the renderer declarative.

import { label, rounded } from './art.js';

export function drawHayBale(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#00000044';
  ctx.beginPath(); ctx.ellipse(0, 18, 31, 9, 0, 0, Math.PI * 2); ctx.fill();
  rounded(ctx, -29, -19, 58, 38, 9);
  ctx.fillStyle = '#d0a44c';
  ctx.fill();
  ctx.strokeStyle = '#6e4b24'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#f4d98a99'; ctx.lineWidth = 2;
  for (let i = -15; i < 20; i += 8) {
    ctx.beginPath(); ctx.moveTo(-26, i); ctx.lineTo(26, i); ctx.stroke();
  }
  ctx.strokeStyle = '#8e6a36'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(-18, 18); ctx.moveTo(18, -18); ctx.lineTo(18, 18); ctx.stroke();
  ctx.strokeStyle = '#e7c772'; ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.moveTo(-31, i * 6); ctx.lineTo(-25, i * 6 - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(31, i * 6); ctx.lineTo(25, i * 6 - 4); ctx.stroke();
  }
  ctx.restore();
}

export function drawCorn(ctx, x, y, time) {
  const bob = Math.sin(time * 3 + x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#00000044';
  ctx.beginPath(); ctx.ellipse(0, 16, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(-0.35);
  rounded(ctx, -7, -17, 14, 32, 7);
  ctx.fillStyle = '#f8cb3f'; ctx.fill();
  ctx.strokeStyle = '#8f5b1d'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = '#c88d26'; ctx.lineWidth = 1;
  for (let i = -12; i < 15; i += 5) {
    ctx.beginPath(); ctx.moveTo(-6, i); ctx.lineTo(6, i); ctx.stroke();
  }
  ctx.fillStyle = '#6aa04c';
  ctx.beginPath(); ctx.ellipse(-9, 16, 7, 3, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9, 15, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawExit(ctx, exit, open, stageName, time) {
  const { x, y, w, h } = exit;
  ctx.save();
  ctx.fillStyle = '#00000055';
  ctx.fillRect(x + 4, y + 6, w, h);
  rounded(ctx, x - 3, y - 4, w + 6, h + 8, 7);
  ctx.fillStyle = '#513723'; ctx.fill();
  ctx.strokeStyle = '#d6a15a'; ctx.lineWidth = 2; ctx.stroke();
  rounded(ctx, x, y, w, h, 5);
  ctx.fillStyle = open ? '#ffdfa0' : '#3a2c25'; ctx.fill();
  ctx.strokeStyle = '#e6b268'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#79572f'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + 3, y + h * i / 4); ctx.lineTo(x + w - 3, y + h * i / 4); ctx.stroke();
  }
  ctx.fillStyle = open ? '#2f8a53' : '#8b3d2e';
  ctx.beginPath(); ctx.arc(x + w - 6, y + h / 2, 3.5, 0, Math.PI * 2); ctx.fill();
  label(ctx, stageName === 'KITCHEN' ? 'CAT FLAP' : 'EXIT', x + w / 2, y - 16, 11, open ? '#fff6d7' : '#e6caa0', 'center');
  if (open) {
    ctx.globalAlpha = 0.4 + 0.25 * Math.sin(time * 5);
    ctx.strokeStyle = '#fff2b5'; ctx.lineWidth = 3;
    rounded(ctx, x - 7, y - 7, w + 14, h + 14, 9); ctx.stroke();
  }
  ctx.restore();
}

export function drawOven(ctx, oven, time) {
  const { x, y, w, h } = oven;
  ctx.save();
  ctx.fillStyle = '#00000066';
  ctx.fillRect(x + 6, y + 8, w, h);
  rounded(ctx, x, y, w, h, 12);
  ctx.fillStyle = '#515d60'; ctx.fill();
  ctx.strokeStyle = '#d8ad6a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#30383a';
  rounded(ctx, x + 8, y + 8, w - 16, 17, 5); ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = '#20282a';
    ctx.beginPath(); ctx.arc(x + 24 + i * 42, y + 16, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e4b768';
    ctx.fillRect(x + 20 + i * 42, y + 22, 8, 2);
  }
  rounded(ctx, x + 12, y + 31, w - 24, h - 43, 8);
  const heat = ctx.createRadialGradient(x + w / 2, y + h - 18, 4, x + w / 2, y + h - 18, w / 2);
  heat.addColorStop(0, '#fff3b4');
  heat.addColorStop(0.4, '#ff8e2c');
  heat.addColorStop(1, '#7b2610');
  ctx.fillStyle = heat; ctx.fill();
  ctx.strokeStyle = '#272322'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#2c2926'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 34); ctx.lineTo(x + w / 2, y + h - 13); ctx.stroke();
  ctx.globalAlpha = 0.55 + 0.18 * Math.sin(time * 5);
  ctx.fillStyle = '#ffe28a';
  for (let i = 0; i < 5; i += 1) {
    const px = x + 25 + i * 30;
    const py = y + 18 - ((time * 26 + i * 13) % 24);
    ctx.beginPath(); ctx.ellipse(px, py, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  label(ctx, 'OVEN', x + w / 2, y - 12, 12, '#ffe6af', 'center');
  label(ctx, 'HOT!', x + w / 2, y + h + 15, 13, '#ffb47b', 'center');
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
  ctx.strokeStyle = '#ffffff30';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 7]);
  ctx.beginPath(); ctx.arc(knife.anchorX, knife.anchorY, knife.length, Math.PI / 2 - 1, Math.PI / 2 + 1); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#6c533b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(knife.anchorX, knife.anchorY); ctx.lineTo(px, py); ctx.stroke();
  ctx.translate(px, py); ctx.rotate(-angle);
  ctx.fillStyle = '#4a3023';
  rounded(ctx, -9, -5, 18, 27, 5); ctx.fill();
  ctx.strokeStyle = '#241812'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#e4eef0';
  ctx.beginPath(); ctx.moveTo(-18, 20); ctx.lineTo(18, 20); ctx.lineTo(9, 95); ctx.lineTo(-8, 95); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#88999e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffffcc';
  ctx.beginPath(); ctx.moveTo(-10, 25); ctx.lineTo(-5, 88); ctx.lineTo(-1, 82); ctx.lineTo(-6, 26); ctx.closePath(); ctx.fill();
  ctx.restore();
  const tipX = px + Math.sin(angle) * 70;
  const tipY = py + Math.cos(angle) * 70;
  label(ctx, 'KNIFE', tipX, tipY + 13, 11, '#ffe1c0', 'center');
}
