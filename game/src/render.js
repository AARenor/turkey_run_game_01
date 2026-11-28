// Camera, layers, particles and the in-world signage the screenshots show.
import { ACTS, CREAM, INK, RUN, VIEW } from './config.js';
import { actFor, drawBackdrop, drawFarmer, drawProp, drawTurkey } from './art.js';
import { actIndexFor } from './world.js';

// A posed illustration for the title card, drawn with the very same art routines as gameplay.
export function renderTitle(ctx, t) {
  drawBackdrop(ctx, ACTS[0], 0, t, VIEW.width, VIEW.ground);
  drawProp(ctx, { type: 'hay', x: 780, height: 116 }, t, VIEW.ground);
  ctx.save();
  ctx.translate(800, VIEW.ground);
  ctx.scale(1.55, 1.55);
  ctx.translate(-800, -VIEW.ground);
  drawFarmer(ctx, 800, VIEW.ground, 'trail', t);
  ctx.restore();
  ctx.save();
  ctx.translate(1060, VIEW.ground + Math.sin(t * 3) * 3);
  ctx.scale(1.65, 1.65);
  ctx.translate(-1060, -VIEW.ground);
  drawTurkey(ctx, 1060, VIEW.ground, 'run', t);
  ctx.restore();
  drawProp(ctx, { type: 'corn', x: 930, height: 96 }, t, VIEW.ground);
  for (let i = 0; i < 6; i++) {
    leaf(ctx, 730 + i * 92, 170 + (i * 71) % 330, 1 + (i % 3) * 0.25, ['#e9a85a', '#c56f45', '#f3c878'][i % 3], t);
  }
  const shade = ctx.createLinearGradient(0, 0, 760, 0);
  shade.addColorStop(0, 'rgba(26,18,15,0.35)');
  shade.addColorStop(1, 'rgba(26,18,15,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 800, VIEW.height);
}

export function cameraFor(player) {
  return Math.max(0, Math.min(RUN.finish - VIEW.width + 380, player.x - 430));
}

function leaf(ctx, x, y, scale, colour, t) {
  ctx.save();
  ctx.translate(x + Math.sin(t * 0.8 + x) * 12, y + Math.cos(t * 0.6 + x) * 9);
  ctx.rotate(t * 0.7 + x);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, -8); ctx.quadraticCurveTo(9, 0, 0, 9); ctx.quadraticCurveTo(-9, 0, 0, -8);
  ctx.fillStyle = colour; ctx.fill();
  ctx.restore();
}

function finishGate(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4d7a55';
  ctx.fillRect(-30, -230, 60, 230);
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.strokeRect(-30, -230, 60, 230);
  ctx.fillStyle = '#6da26c';
  ctx.beginPath(); ctx.arc(0, -238, 62, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.fillText('FREEDOM', 0, -211);
  for (let i = 0; i < 6; i++) {
    leaf(ctx, -18 + (i % 3) * 18, -220 + i * 30, 0.8, '#a6c37c', t + i);
  }
  ctx.restore();
}

function lanternBeam(ctx, farmerX, groundY, alert, mode, t) {
  const originX = farmerX + 49;
  const originY = groundY - 40;
  const reach = mode === 'charge' ? 300 : 215;
  const sweep = Math.sin(t * 1.8) * 26;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.lineTo(originX + reach, originY - 96 + sweep);
  ctx.lineTo(originX + reach, originY + 76 + sweep);
  ctx.closePath();
  const beam = ctx.createLinearGradient(originX, originY, originX + reach, originY);
  const warm = mode === 'charge' ? '255,107,70' : '255,222,130';
  beam.addColorStop(0, `rgba(${warm},0.44)`);
  beam.addColorStop(1, `rgba(${warm},0)`);
  ctx.fillStyle = beam;
  ctx.fill();
  ctx.restore();
}

export function renderScene(ctx, state, t) {
  const { player, farmer, props, decoys, particles } = state;
  const cameraX = cameraFor(player);
  state.cameraX = cameraX;
  const act = actFor(player.x);
  const actNo = actIndexFor(player.x);

  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake * 14, (Math.random() - 0.5) * state.shake * 8);
  }

  drawBackdrop(ctx, act, cameraX, t, VIEW.width, VIEW.ground);

  // Finish arch sits just beyond the last oven.
  const gateX = RUN.finish - cameraX;
  if (gateX > -120 && gateX < VIEW.width + 120) finishGate(ctx, gateX, VIEW.ground, t);

  for (const prop of props) {
    const sx = prop.x - cameraX;
    if (sx < -120 || sx > VIEW.width + 120) continue;
    if ((prop.type === 'corn' || prop.type === 'feather') && prop.taken) continue;
    drawProp(ctx, { ...prop, x: sx }, t, VIEW.ground);
  }
  // Small action cues above the next hazards: readable cues make the chase fair.
  const cues = { hurdle: 'JUMP', snare: 'JUMP', beam: 'SLIDE', knife: 'SLIDE', jar: 'DUCK', oven: 'JUMP!', barrel: 'JUMP' };
  for (const prop of props) {
    const ahead = prop.x - player.x;
    if (ahead < 40 || ahead > 430 || !cues[prop.type]) continue;
    const sx = prop.x - cameraX;
    const cueY = VIEW.ground - (prop.type === 'knife' || prop.type === 'jar' ? 182 : 152);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = cues[prop.type];
    const width = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(44,31,25,0.86)';
    ctx.beginPath(); ctx.roundRect(sx - width / 2, cueY - 18, width, 25, 6); ctx.fill();
    ctx.strokeStyle = '#f0bd63'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffe3a4';
    ctx.fillText(label, sx, cueY);
  }

  for (const decoy of decoys) {
    const age = t - decoy.at;
    if (age < 1.5) drawProp(ctx, { type: 'decoy', x: decoy.x - cameraX, age: Math.min(1, age / 0.55) }, t, VIEW.ground);
  }

  for (const p of particles) {
    const age = t - p.at;
    if (age > p.life) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.beginPath();
    ctx.arc(p.x - cameraX, p.y - age * p.vy + age * age * 160, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.colour;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const farmerX = farmer.x - cameraX;
  if (farmerX > -180 && farmerX < VIEW.width + 140) {
    lanternBeam(ctx, farmerX, VIEW.ground, farmer.alert, farmer.mode, t);
    drawFarmer(ctx, farmerX, VIEW.ground, farmer.mode, t);
  }

  const turkeyX = player.x - cameraX;
  const flicker = player.invuln > 0 && Math.floor(t * 16) % 2 === 0 ? 0.48 : 1;
  drawTurkey(ctx, turkeyX, player.y, player.pose, t, flicker);

  // Nearby cover gets a discreet hint exactly when hiding becomes possible.
  if (player.pose !== 'hide' && player.invuln <= 0) {
    for (const prop of props) {
      if (prop.type !== 'hay' && prop.type !== 'cabinet') continue;
      const dx = prop.x - player.x;
      if (Math.abs(dx) > 96 || Math.abs(dx) < 24) continue;
      const hx = prop.x - cameraX;
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff6d8';
      ctx.fillText('H · HIDE', hx + 32, VIEW.ground - (prop.type === 'hay' ? 92 : 126));
      break;
    }
  }

  // Speed streaks and floating leaves sell forward motion without hiding the art.
  if (state.sprinting) {
    ctx.strokeStyle = 'rgba(255,247,217,0.45)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const sy = VIEW.playTop + ((i * 83 + t * 300) % (VIEW.ground - VIEW.playTop));
      const sx = (i * 211 + t * 900) % VIEW.width;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 54, sy); ctx.stroke();
    }
  }
  for (let i = 0; i < 7; i++) {
    const driftX = ((i * 193 - cameraX * 0.6 + t * 24) % (VIEW.width + 100) + VIEW.width + 100) % (VIEW.width + 100) - 50;
    const colour = ['#e9a85a', '#c56f45', '#f3c878'][i % 3];
    leaf(ctx, driftX, 150 + (i * 67) % 380, 0.8 + (i % 3) * 0.2, colour, t);
  }
  if (act.name === 'KITCHEN') {
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      const sx = ((i * 260 - cameraX * 0.7 + t * 35) % (VIEW.width + 200)) - 100;
      ctx.beginPath();
      ctx.moveTo(sx, VIEW.ground - 140); ctx.quadraticCurveTo(sx + 20, VIEW.ground - 175, sx - 8, VIEW.ground - 205);
      ctx.stroke();
    }
  }

  // Chapter ribbon, shown for the first seconds of each act.
  if (state.bannerTime > 0) {
    const alpha = Math.min(1, state.bannerTime * 1.4);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#30231d';
    ctx.fillRect(340, 214, 600, 132);
    ctx.strokeStyle = '#f2c664'; ctx.lineWidth = 4;
    ctx.strokeRect(348, 222, 584, 116);
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillStyle = '#f2c664';
    ctx.fillText(`${ACTS[actNo].chapter}  ·  ${ACTS[actNo].name}`, 640, 262);
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillStyle = CREAM;
    ctx.fillText(ACTS[actNo].tagline, 640, 308);
    ctx.globalAlpha = 1;
  }

  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,108,72,${Math.min(0.42, state.flash)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  ctx.restore();
}
