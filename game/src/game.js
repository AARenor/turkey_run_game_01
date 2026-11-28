// The state machine: one run, three acts, collisions, scoring and both endings.
import { ACTS, RUN, VIEW } from './config.js';
import { playSound } from './audio.js';
import { createFarmer, distractFarmer, updateFarmer } from './farmer.js';
import { say, showScreen } from './interface.js';
import { createPlayer, hurtPlayer, updatePlayer } from './player.js';
import { renderScene, renderTitle } from './render.js';
import { actIndexFor, buildCourse, distanceMetres, hazardHits } from './world.js';

export function createGame(ctx) {
  const state = {
    mode: 'title',
    player: createPlayer(),
    farmer: createFarmer(),
    props: buildCourse(),
    decoys: [],
    particles: [],
    t: 0,
    runTime: 0,
    toast: '',
    toastTime: 0,
    flash: 0,
    shake: 0,
    bannerTime: 0,
    sprinting: false,
    objective: 'Reach the garden door before dinner is served',
    lastAct: -1,
  };

  function burst(x, y, colour, count, force = 1) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x, y, at: state.t, life: 0.5 + Math.random() * 0.4,
        vy: (60 + Math.random() * 150) * force,
        size: 2 + Math.random() * 4,
        colour,
      });
    }
  }

  function reset() {
    state.player = createPlayer();
    state.farmer = createFarmer();
    state.props = buildCourse();
    state.decoys = [];
    state.particles = [];
    state.runTime = 0;
    state.toastTime = 0;
    state.flash = 0;
    state.shake = 0;
    state.bannerTime = 2.4;
    state.lastAct = 0;
    state.sprinting = false;
    state.objective = 'Act I · Clear the farmyard fences';
    state.mode = 'playing';
    showScreen(null, state);
  }

  function finish(kind) {
    state.mode = kind;
    state.bannerTime = 0;
    state.toastTime = 0;
    state.player.score += kind === 'escaped' ? 1500 + state.player.feathers * 250 : 0;
    showScreen(kind, state);
    playSound(kind === 'escaped' ? 'win' : 'lose');
  }

  function consumeEvents(events) {
    for (const event of events) {
      switch (event.type) {
        case 'jump':
          playSound('jump');
          burst(state.player.x, VIEW.ground, '#e7c07b', 7);
          break;
        case 'hide':
          playSound('hide');
          say('HIDDEN · the lantern passed by', 1.3, state);
          break;
        case 'decoy':
          playSound('decoy');
          distractFarmer(state.farmer, event.x);
          state.decoys.push({ x: event.x, at: state.t });
          say('CORN DECOY · the farmer took the bait', 1.4, state);
          break;
        case 'alert':
          playSound('alert');
          say('SPOTTED! The farmer is charging', 1.7, state);
          state.shake = 0.6;
          break;
        case 'catch':
          if (hurtPlayer(state.player)) {
            state.flash = 0.8;
            state.shake = 1;
            burst(state.player.x, VIEW.ground - 60, '#f4d9a0', 14, 1.4);
            playSound('hit');
            say('CAUGHT! A feather lost', 1.4, state);
          }
          break;
        default:
          break;
      }
    }
  }

  function checkProps(dt) {
    const player = state.player;
    for (const prop of state.props) {
      const dx = Math.abs(player.x - prop.x);
      if (dx > 130) continue;
      if (prop.type === 'corn' || prop.type === 'feather') {
        if (!prop.taken && dx < 42 && Math.abs(player.y - (VIEW.ground - prop.height)) < 78) {
          prop.taken = true;
          if (prop.type === 'corn') {
            player.corn++;
            player.decoys = Math.min(RUN.maxDecoys, player.decoys + (player.corn % 4 === 0 ? 1 : 0));
            player.score += 120;
            burst(prop.x, VIEW.ground - prop.height, '#ffd65e', 8);
          } else {
            player.feathers = Math.min(RUN.maxFeathers, player.feathers + 1);
            player.score += 240;
            burst(prop.x, VIEW.ground - prop.height, '#fff3d0', 12);
          }
          playSound(prop.type === 'corn' ? 'corn' : 'feather');
        }
        continue;
      }
      if (dx < 72 && hazardHits(prop, player, state.t)) {
        if (hurtPlayer(player)) {
          state.flash = 0.7;
          state.shake = 0.9;
          burst(player.x, VIEW.ground - 55, '#f2b16b', 13, 1.3);
          playSound('hit');
          const messages = {
            hurdle: 'FENCE! Jump the rails',
            beam: 'DUCK! Slide under the beam',
            snare: 'SNARE! Jump the trap',
            jar: 'JAR! Mind the shelf',
            knife: 'KNIFE! Slide under the blade',
            oven: 'OVEN! Leap the hot blast',
            barrel: 'BARREL! Jump clear',
          };
          say(messages[prop.type] || 'OUCH!', 1.4, state);
        }
      } else if (dx > 48 && dx < 82 && player.nearMissCooldown <= 0 && !hazardHits(prop, player, state.t)) {
        player.nearMisses++;
        player.nearMissCooldown = 0.6;
        player.score += 75;
        say('NARROW ESCAPE +75', 0.8, state);
      }
    }
  }

  function update(dt, input) {
    state.t += dt;
    state.flash = Math.max(0, state.flash - dt * 2.4);
    state.shake = Math.max(0, state.shake - dt * 3);
    state.toastTime = Math.max(0, state.toastTime - dt);
    state.bannerTime = Math.max(0, state.bannerTime - dt);
    state.player.nearMissCooldown = Math.max(0, (state.player.nearMissCooldown || 0) - dt);

    if (state.mode === 'title' || state.mode === 'paused') {
      state.farmer.steps += dt;
      return;
    }
    if (state.mode === 'escaped' || state.mode === 'caught') return;

    state.runTime += dt;
    const events = [];
    const motion = updatePlayer(state.player, input, dt, state.props, state.t, events);
    state.sprinting = motion.sprinting;
    updateFarmer(state.farmer, state.player, dt, motion.sprinting, events);
    consumeEvents(events);
    checkProps(dt);

    state.player.score += (motion.speed * dt) / 7 + (motion.sprinting ? 8 * dt : 0);

    const act = actIndexFor(state.player.x);
    if (act !== state.lastAct) {
      state.lastAct = act;
      state.bannerTime = 2.4;
      playSound('act');
      state.objective = [
        'Act I · Clear the farmyard fences',
        'Act II · Cross the pantry shelves',
        'Act III · Past the ovens to freedom',
      ][act];
    }

    if (state.player.feathers <= 0) finish('caught');
    else if (state.player.x >= RUN.finish) finish('escaped');
    else if (state.runTime > RUN.timeLimit) {
      say('THE DINNER BELL RANG', 1, state);
      finish('caught');
    }
  }

  function draw() {
    if (state.mode === 'title') renderTitle(ctx, state.t);
    else renderScene(ctx, state, state.t);
  }

  // Used only by the maker's browser capture: render a genuine in-game moment for screenshots.
  function poseForScreenshot(x, options = {}) {
    reset();
    state.player.x = x;
    state.player.score = options.score ?? 6000;
    state.player.decoys = options.decoys ?? 2;
    state.player.stamina = options.stamina ?? 76;
    state.player.pose = options.pose || 'run';
    state.farmer.x = x - (options.gap ?? 225);
    state.farmer.alert = options.alert ?? 72;
    state.farmer.mode = options.mode || 'trail';
    state.sprinting = true;
    state.t = options.time ?? 2.4;
    state.mode = 'paused';
    state.bannerTime = 0;
    state.toastTime = 0;
    state.lastAct = actIndexFor(x);
    state.objective = state.lastAct === 2 ? 'Act III · Past the ovens to freedom' : 'Act II · Cross the pantry shelves';
    showScreen(null, state);
  }

  return {
    state,
    reset,
    draw,
    update,
    poseForScreenshot,
    start: reset,
    title() { state.mode = 'title'; showScreen('title', state); },
    pause() { if (state.mode === 'playing') { state.mode = 'paused'; showScreen('paused', state); } },
    resume() { if (state.mode === 'paused') { state.mode = 'playing'; showScreen(null, state); } },
    metres() { return distanceMetres(state.player.x); },
    acts: ACTS,
  };
}
