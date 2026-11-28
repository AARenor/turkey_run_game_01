// The Last Gobble: one 16:9 design canvas, three handcrafted escape acts.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND = 552;
export const PLAYER_X = 390;
export const GOAL_DISTANCE = 120;
export const RUN_SECONDS = 48;
export const SCROLL_SPEED = 330;

export const PALETTE = {
  ink: '#291b29',
  deep: '#171b24',
  cream: '#fff1d0',
  paper: '#f6ddb0',
  gold: '#ffc75c',
  orange: '#ee8642',
  rust: '#b74635',
  red: '#df4c43',
  moss: '#677c4e',
  sage: '#a3b878',
  teal: '#315b5d',
  blue: '#587487',
  white: '#fff9e9',
};

export const ACTS = [
  {
    name: 'THE FARMYARD',
    short: 'FARMYARD',
    kicker: 'ACT I',
    goal: 'Clear the pumpkin patch',
    sky: ['#f6b96c', '#f7d795'],
    ground: '#6d7549',
    edge: '#454d35',
    speed: 1,
  },
  {
    name: 'THE PANTRY',
    short: 'PANTRY',
    kicker: 'ACT II',
    goal: 'Slip past the supper shelves',
    sky: ['#3e3946', '#7a4c42'],
    ground: '#694636',
    edge: '#3c2c2e',
    speed: 1.08,
  },
  {
    name: 'THE KITCHEN',
    short: 'KITCHEN',
    kicker: 'ACT III',
    goal: 'Reach the garden door',
    sky: ['#27434a', '#53655a'],
    ground: '#8f7961',
    edge: '#51463e',
    speed: 1.16,
  },
];

export const CONTROLS = {
  jump: 'SPACE',
  slide: 'S / ↓',
  sprint: 'SHIFT',
  decoy: 'E / CLICK',
};

export const HAZARD_BEATS = [
  { at: 4.1, type: 'fence' },
  { at: 7.4, type: 'puddle' },
  { at: 10.7, type: 'hay' },
  { at: 13.8, type: 'fence' },
  { at: 17.7, type: 'beam' },
  { at: 20.6, type: 'crate' },
  { at: 23.6, type: 'knife' },
  { at: 26.5, type: 'oven' },
  { at: 29.6, type: 'fence' },
  { at: 33.6, type: 'knife' },
  { at: 35.9, type: 'oven' },
  { at: 38.4, type: 'beam' },
  { at: 40.8, type: 'hay' },
  { at: 43.0, type: 'oven' },
  { at: 45.5, type: 'knife' },
];

export const CRANBERRY_BEATS = [
  { at: 2.8, arc: 0 }, { at: 5.7, arc: 1 }, { at: 8.8, arc: 2 },
  { at: 12.0, arc: 1 }, { at: 16.0, arc: 0 }, { at: 19.0, arc: 2 },
  { at: 22.2, arc: 1 }, { at: 25.2, arc: 2 }, { at: 28.5, arc: 1 },
  { at: 32.2, arc: 0 }, { at: 34.8, arc: 2 }, { at: 37.2, arc: 1 },
  { at: 39.7, arc: 2 }, { at: 42.2, arc: 1 }, { at: 44.6, arc: 2 },
  { at: 46.3, arc: 1 },
];

export const BUTTONS = {
  start: { x: 92, y: 546, w: 318, h: 68 },
  restart: { x: 490, y: 548, w: 300, h: 62 },
  menu: { x: 814, y: 548, w: 220, h: 62 },
  resume: { x: 490, y: 404, w: 300, h: 62 },
};
