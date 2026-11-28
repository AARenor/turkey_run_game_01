// Pursuit AI: the farmer trails, hears a sprint, spots the turkey, searches cover and charges.
import { VIEW } from './config.js';
import { actIndexFor } from './world.js';

export function createFarmer() {
  return {
    x: -170,
    y: VIEW.ground,
    alert: 8,
    mode: 'trail',
    distract: 0,
    distractX: 0,
    warned: false,
    steps: 0,
  };
}

export function updateFarmer(farmer, player, dt, sprinting, events) {
  const gap = player.x - farmer.x;
  const hidden = player.pose === 'hide';
  let speed;

  farmer.distract = Math.max(0, farmer.distract - dt);
  if (farmer.distract > 0) {
    farmer.mode = 'distracted';
    speed = 135;
    const towardsDecoy = farmer.distractX - farmer.x;
    farmer.x += Math.sign(towardsDecoy) * Math.min(Math.abs(towardsDecoy), speed * dt);
    farmer.alert = Math.max(0, farmer.alert - 18 * dt);
  } else if (hidden) {
    farmer.mode = 'search';
    farmer.alert = Math.max(0, farmer.alert - 62 * dt);
    speed = gap < 220 ? 62 : 148;
  } else {
    if (gap < 480) farmer.alert += (gap < 250 ? 13 : 5) * dt;
    else farmer.alert -= 18 * dt;
    if (sprinting) farmer.alert += 3 * dt;
    farmer.alert = Math.min(100, Math.max(0, farmer.alert));
    if (farmer.alert >= 82) farmer.mode = 'charge';
    else farmer.mode = 'trail';
    if (!farmer.warned && farmer.alert >= 82) {
      farmer.warned = true;
      events.push({ type: 'alert' });
    }
    if (farmer.alert < 55) farmer.warned = false;
    const act = actIndexFor(player.x);
    if (farmer.mode === 'charge') speed = 390 + act * 8;
    else if (gap > 470) speed = 360;
    else if (gap > 300) speed = 320;
    else if (gap < 150) speed = 220;
    else speed = 285;
  }

  if (farmer.distract <= 0) {
    farmer.x += speed * dt;
    farmer.x = Math.min(farmer.x, player.x + 10);
  }
  farmer.steps += dt * (speed / 40);

  // A cornered turkey loses a feather and the farmer is thrown back by the scramble.
  if (!hidden && player.invuln <= 0 && player.x - farmer.x < 28) {
    events.push({ type: 'catch' });
    farmer.x = player.x - 400;
    farmer.alert = 25;
    farmer.mode = 'trail';
  }
}

export function distractFarmer(farmer, x) {
  farmer.distract = 1.45;
  farmer.distractX = x;
  farmer.mode = 'distracted';
  farmer.alert = Math.max(0, farmer.alert - 12);
}
