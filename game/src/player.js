// Turkey physics and player actions: run, jump, slide, hide in cover, sprint and throw corn.
import { RUN, VIEW } from './config.js';
import { coverNear } from './world.js';

export function createPlayer() {
  return {
    x: 150,
    y: VIEW.ground,
    vy: 0,
    pose: 'run',
    slide: 0,
    hide: 0,
    stun: 0,
    grace: 0,
    invuln: 0,
    stamina: 100,
    score: 0,
    feathers: RUN.maxFeathers,
    corn: 0,
    decoys: RUN.maxDecoys,
    nearMisses: 0,
    hiddenIn: null,
  };
}

export function updatePlayer(player, input, dt, props, t, events) {
  player.invuln = Math.max(0, player.invuln - dt);
  player.grace = Math.max(0, player.grace - dt);
  player.decoyCooldown = Math.max(0, player.decoyCooldown - dt);
  player.stun = Math.max(0, player.stun - dt);

  if (input.decoyPressed() && player.decoys > 0 && player.decoyCooldown <= 0 && player.stun <= 0) {
    player.decoys--;
    player.decoyCooldown = RUN.decoyCooldown;
    events.push({ type: 'decoy', x: player.x + 64 });
  }

  if (input.hidePressed() && player.hide <= 0 && player.stun <= 0 && player.pose !== 'jump') {
    const cover = coverNear(props, player.x);
    if (cover) {
      player.hide = RUN.hideDuration;
      player.hiddenIn = cover.prop;
      events.push({ type: 'hide' });
    }
  }

  if (input.jumpPressed() && player.pose !== 'jump' && player.hide <= 0 && player.stun <= 0) {
    player.vy = RUN.jumpVelocity;
    player.pose = 'jump';
    player.grace = 0.55;
    events.push({ type: 'jump' });
  }

  if (input.slidePressed() && player.pose !== 'jump' && player.slide <= 0 && player.stun <= 0) {
    player.slide = RUN.slideDuration;
    player.grace = 0.55;
  }

  let speed = RUN.runSpeed;
  const sprinting = input.sprint() && player.stamina > 1 && player.hide <= 0 && player.stun <= 0;
  if (sprinting) {
    speed = RUN.sprintSpeed;
    player.stamina = Math.max(0, player.stamina - 18 * dt);
  } else {
    player.stamina = Math.min(100, player.stamina + 24 * dt);
  }
  if (input.slow() && player.stun <= 0) speed = RUN.walkSpeed;
  if (player.slide > 0) speed *= 0.8;

  if (player.hide > 0) {
    player.hide = Math.max(0, player.hide - dt);
    player.pose = 'hide';
    speed = 0;
    if (player.hide === 0) player.hiddenIn = null;
  } else if (player.slide > 0) {
    player.slide = Math.max(0, player.slide - dt);
    player.pose = 'slide';
  } else if (player.stun > 0) {
    player.pose = 'run';
    speed = 75;
  } else if (player.pose === 'jump') {
    player.y += player.vy * dt;
    player.vy += RUN.gravity * dt;
    if (player.y >= VIEW.ground) {
      player.y = VIEW.ground;
      player.vy = 0;
      player.pose = 'run';
      events.push({ type: 'land' });
    }
  } else {
    player.pose = 'run';
  }

  player.x = Math.min(RUN.finish + 30, Math.max(0, player.x + speed * dt));
  return { speed, sprinting, t };
}

export function hurtPlayer(player) {
  if (player.invuln > 0 || player.hide > 0 || player.feathers <= 0) return false;
  player.feathers = Math.max(0, player.feathers - 1);
  player.invuln = RUN.invulnerable;
  player.stun = 0.42;
  player.x = Math.max(0, player.x - 62);
  player.slide = 0;
  return true;
}
