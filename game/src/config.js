// Tuning and palette for Feast or Flight. One job: every number and colour the game uses.
export const VIEW = {
  width: 1280,
  height: 720,
  ground: 574,
  playTop: 92,
  playBottom: 648,
};

export const RUN = {
  finish: 9000,
  pixelsPerMetre: 20,
  walkSpeed: 148,
  runSpeed: 224,
  sprintSpeed: 336,
  gravity: 2180,
  jumpVelocity: -790,
  slideDuration: 0.68,
  hideDuration: 1.5,
  invulnerable: 2.2,
  maxFeathers: 4,
  maxDecoys: 3,
  timeLimit: 115,
};

export const ACTS = [
  {
    name: 'FARMYARD',
    chapter: 'ACT I',
    tagline: 'Over the fence, past the hay',
    start: 0,
    end: 3000,
    skyTop: '#8fc6cf',
    skyBottom: '#fbe6b4',
    hillBack: '#b5c889',
    hillFront: '#7fa76d',
    floor: '#a97c50',
    floorLine: '#5f432c',
    accent: '#e6a13a',
  },
  {
    name: 'PANTRY',
    chapter: 'ACT II',
    tagline: 'Shelves, jars and a sharpened blade',
    start: 3000,
    end: 6000,
    skyTop: '#b98d71',
    skyBottom: '#f5d3a0',
    hillBack: '#c9a078',
    hillFront: '#9a6d50',
    floor: '#b58d63',
    floorLine: '#64422f',
    accent: '#d97146',
  },
  {
    name: 'KITCHEN',
    chapter: 'ACT III',
    tagline: 'The oven is hot. The door is close.',
    start: 6000,
    end: 9000,
    skyTop: '#688b8a',
    skyBottom: '#e6bf8d',
    hillBack: '#93a5a0',
    hillFront: '#6e817e',
    floor: '#9c9584',
    floorLine: '#4f514f',
    accent: '#eb7439',
  },
];

export const INK = '#30231d';
export const CREAM = '#fff3d4';
export const TURKEY = {
  body: '#b96a40',
  light: '#df9a5e',
  dark: '#7f4029',
  tail: ['#c06b3e', '#e29a55', '#9c4d34', '#edb96c', '#b85f38'],
  wattle: '#d1493f',
};
export const FARMER = {
  shirt: '#d76a43',
  shirtDark: '#a54730',
  denim: '#345d72',
  skin: '#f3c99a',
  hat: '#e6c477',
};
export const GOLD = '#f5c85c';
export const LEAF = '#73a06a';
