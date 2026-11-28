// DOM heads-up display and the title / pause / win / caught cards.
import { ACTS, RUN } from './config.js';
import { actIndexFor, distanceMetres } from './world.js';
import { isMuted } from './audio.js';

const el = (id) => document.getElementById(id);
let lastToast = '';

export function updateInterface(state) {
  const { player, farmer } = state;
  const metres = Math.floor(distanceMetres(player.x));
  el('distance-text').textContent = `${metres} / ${RUN.finish / RUN.pixelsPerMetre} m`;
  el('distance-fill').style.width = `${Math.min(100, (player.x / RUN.finish) * 100)}%`;
  el('score-value').textContent = Math.floor(player.score).toLocaleString('en-US');
  el('act-name').textContent = ACTS[actIndexFor(player.x)].name;
  el('act-chapter').textContent = ACTS[actIndexFor(player.x)].chapter;
  el('feathers').textContent = '❦'.repeat(player.feathers) + '·'.repeat(RUN.maxFeathers - player.feathers);
  el('alert-fill').style.width = `${Math.min(100, farmer.alert)}%`;
  el('alert-fill').style.background = farmer.alert > 82 ? '#e2533c' : farmer.alert > 45 ? '#efa541' : '#8fc08b';
  el('alert-label').textContent = farmer.mode === 'charge' ? 'CHARGING!' : farmer.mode === 'search' ? 'SEARCHING' : farmer.mode === 'distracted' ? 'DISTRACTED' : 'TRAILING';
  el('stamina-fill').style.width = `${player.stamina}%`;
  el('decoy-count').textContent = String(player.decoys);
  el('mute-state').textContent = isMuted() ? 'SOUND OFF' : 'SOUND ON';
  el('toast').textContent = state.toastTime > 0 ? state.toast : '';
  if (state.toastTime > 0 && state.toast !== lastToast) lastToast = state.toast;
  el('objective-text').textContent = state.objective;
}

const screens = {
  title: {
    kicker: 'AN ORIGINAL THANKSGIVING ESCAPE',
    title: 'FEAST<br><em>OR FLIGHT</em>',
    sub: 'Dinner is at six. You are the main course.<br>Run the farmyard, cross the pantry, outpace the kitchen.',
    stats: [
      ['3 ACTS', 'Farmyard → Pantry → Kitchen'],
      ['YOUR MOVES', 'Sprint · jump · slide · hide · toss corn'],
      ['THE RULE', 'Four feathers left and you reach the garden door'],
    ],
    button2: null,
    foot: 'ENTER or CLICK · ARROWS / A D to move · SPACE to jump · SHIFT to sprint · H to hide · F to throw corn',
  },
  escaped: {
    kicker: 'THE GARDEN DOOR SWINGS OPEN',
    title: 'ESCAPED!',
    sub: 'One brave bird. One cold dinner plate.',
    button: 'RUN AGAIN',
    button2: 'TITLE SCREEN',
    foot: 'A cleaner line, a longer sprint and more corn mean a higher score.',
  },
  caught: {
    kicker: 'THE FARMER GOT YOU',
    title: 'DINNER IS SERVED',
    sub: 'The lantern found your tail feathers.',
    button: 'TRY AGAIN',
    button2: 'TITLE SCREEN',
    foot: 'Hide in hay when the lantern sweeps. Corn decoys buy you a clean second.',
  },
  paused: {
    kicker: 'A MOMENT OF BREATH',
    title: 'PAUSED',
    sub: 'The farmer is pretending not to notice.',
    button: 'KEEP RUNNING',
    button2: 'TITLE SCREEN',
    foot: 'P or ESC to resume',
  },
};

export function showScreen(kind, state) {
  const overlay = el('overlay');
  const dim = Boolean(kind) && kind !== 'paused';
  el('hud-top').classList.toggle('dim', dim);
  el('hud-bottom').classList.toggle('dim', dim);
  if (!kind) { overlay.classList.add('hidden'); return; }
  overlay.classList.remove('hidden');
  overlay.dataset.screen = kind;
  const data = screens[kind];
  el('panel-kicker').innerHTML = data.kicker;
  el('panel-title').innerHTML = data.title;
  el('panel-sub').innerHTML = data.sub;
  let stats = data.stats || [];
  if (kind === 'escaped' || kind === 'caught') {
    stats = [
      ['SCORE', Math.floor(state.player.score).toLocaleString('en-US')],
      ['DISTANCE', `${Math.floor(distanceMetres(state.player.x))} m of ${RUN.finish / RUN.pixelsPerMetre} m`],
      ['CORN / NEAR MISSES', `${state.player.corn} / ${state.player.nearMisses}`],
    ];
  }
  el('panel-stats').innerHTML = stats.map(([k, v]) => `<div class="stat"><span>${k}</span><strong>${v}</strong></div>`).join('');
  el('panel-button').textContent = data.button;
  el('panel-button2').classList.toggle('hidden', !data.button2);
  if (data.button2) el('panel-button2').textContent = data.button2;
  el('panel-foot').textContent = data.foot;
}

export function say(text, seconds, state) {
  state.toast = text;
  state.toastTime = seconds;
}
