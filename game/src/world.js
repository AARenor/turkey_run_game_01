// The three-act course: a deterministic list of hazards, cover and pickups.
import { ACTS, RUN } from './config.js';

const FARM = ['hurdle', 'corn', 'hay', 'beam', 'snare', 'corn', 'hurdle', 'hay', 'feather', 'beam', 'snare', 'corn'];
const PANTRY = ['jar', 'cabinet', 'knife', 'corn', 'barrel', 'beam', 'jar', 'corn', 'knife', 'cabinet', 'snare', 'feather'];
const KITCHEN = ['oven', 'corn', 'knife', 'beam', 'oven', 'hay', 'knife', 'corn', 'barrel', 'oven', 'snare', 'feather'];

export function buildCourse() {
  const props = [];
  for (let act = 0; act < ACTS.length; act++) {
    const list = [FARM, PANTRY, KITCHEN][act];
    const start = ACTS[act].start + 620;
    for (let i = 0; start + i * 320 < ACTS[act].end - 220; i++) {
      const type = list[i % list.length];
      const x = start + i * 320;
      const prop = {
        type,
        x,
        act,
        phase: (i * 1.37) % (Math.PI * 2),
        width: type === 'hurdle' ? 66 : type === 'beam' ? 92 : 64,
        height: type === 'jar' || type === 'knife' ? 132 : type === 'corn' ? 96 : 116,
        taken: false,
        hotAt(t) { return ((t + this.phase) % 3.2) < 1.35; },
      };
      props.push(prop);
      if (i % 4 === 2) props.push({ ...prop, type: 'corn', x: x + 92, height: 150, hotAt: prop.hotAt });
    }
  }
  props.sort((a, b) => a.x - b.x);
  return props;
}

// Nearest piece of cover for the hide action.
export function coverNear(props, x) {
  let best = null;
  let distance = 96;
  for (const prop of props) {
    if (prop.type !== 'hay' && prop.type !== 'cabinet') continue;
    const d = Math.abs(prop.x - x);
    if (d < distance) { distance = d; best = prop; }
  }
  return best ? { prop: best, distance } : null;
}

export function hazardHits(prop, player, t) {
  if (player.grace > 0 || player.invuln > 0) return false;
  const dx = player.x - prop.x;
  const standing = player.pose !== 'slide' && player.pose !== 'hide';
  const airborne = player.pose === 'jump';
  switch (prop.type) {
    case 'hurdle':
      return Math.abs(dx) < 32 && !airborne;
    case 'beam':
      return Math.abs(dx) < 40 && standing && player.y > 508;
    case 'snare':
      return Math.abs(dx) < 24 && !airborne;
    case 'jar':
      return Math.abs(dx) < 24 && player.y < 492 && Math.sin(t * 5 + prop.phase) > 0.15;
    case 'knife':
      return Math.abs(dx) < 40 && standing && Math.sin(t * 2.6 + prop.phase) > 0.42;
    case 'oven':
      return Math.abs(dx) < 52 && prop.hotAt(t) && !airborne;
    case 'barrel': {
      const rollingX = prop.x - Math.min(260, t * 34) % 260;
      return Math.abs(player.x - rollingX) < 30 && !airborne;
    }
    default:
      return false;
  }
}

export function actIndexFor(x) {
  if (x < ACTS[1].start) return 0;
  if (x < ACTS[2].start) return 1;
  return 2;
}

export function distanceMetres(x) {
  return Math.min(RUN.finish, Math.max(0, x)) / RUN.pixelsPerMetre;
}
