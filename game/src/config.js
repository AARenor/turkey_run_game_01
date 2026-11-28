// Shared tuning and stage copy for "Turkey Trot: Breakout".
// The design canvas is 1024x640; CSS scales it to the browser window.

export const VIEW_W = 1024;
export const VIEW_H = 640;

export const ARENA = { x: 204, y: 72, w: 616, h: 484 };
export const SIDE = { left: 12, leftW: 184, right: 828, rightW: 184 };
export const TOP = { h: 64 };
export const BOTTOM_Y = 566;

export const PALETTE = {
  ink: '#28251f',
  cream: '#fff1cd',
  gold: '#f0b348',
  rust: '#b8532c',
  red: '#d94b3a',
  moss: '#5d7d4b',
  deep: '#17242c',
  panel: '#243139',
  panelLight: '#34444b',
  oven: '#ff8431',
};

export const STAGES = [
  {
    name: 'FARMYARD',
    short: 'YARD',
    goal: 'Reach the farm gate',
    ground: '#7b8b52',
    accent: '#c5b86b',
    bales: [[95, 105], [300, 92], [176, 322], [410, 335]],
    patrol: [[60, 70], [300, 70], [300, 390], [70, 390]],
    exit: { x: 492, y: 128, w: 34, h: 76 },
    corn: [[70, 210], [250, 175], [390, 275]],
    knives: [],
    oven: null,
    danger: 'FARMER + LANTERN',
  },
  {
    name: 'BARN',
    short: 'BARN',
    goal: 'Reach the kitchen door',
    ground: '#78513a',
    accent: '#d6a45a',
    bales: [[110, 100], [330, 130], [200, 330], [430, 360]],
    patrol: [[70, 90], [430, 100], [420, 390], [80, 370]],
    exit: { x: 490, y: 292, w: 36, h: 88 },
    corn: [[90, 290], [280, 230], [430, 120]],
    knives: [{ anchorX: 270, anchorY: -20, length: 210, speed: 1.55, phase: 0.4 }],
    oven: null,
    danger: 'SWINGING KNIFE',
  },
  {
    name: 'KITCHEN',
    short: 'KITCHEN',
    goal: 'Escape through the cat flap',
    ground: '#8c8275',
    accent: '#f2c76b',
    bales: [[80, 115], [330, 100], [120, 350], [330, 340]],
    patrol: [[70, 80], [350, 90], [435, 390], [70, 380]],
    exit: { x: 490, y: 40, w: 38, h: 70 },
    corn: [[80, 235], [255, 200], [400, 305]],
    knives: [
      { anchorX: 195, anchorY: -18, length: 205, speed: 1.7, phase: 0 },
      { anchorX: 400, anchorY: -18, length: 190, speed: 1.25, phase: 2.1 },
    ],
    oven: { x: 175, y: 370, w: 174, h: 104 },
    danger: 'OVEN + TWO KNIVES',
  },
];

export const RULES = {
  totalTime: 105,
  cornPerStage: 2,
  lives: 3,
  turkeySpeed: 170,
  sprintSpeed: 260,
  staminaMax: 100,
  farmerSpeed: 120,
  chaseSpeed: 168,
  visionRange: 150,
  visionAngle: 0.52,
  hitCooldown: 1.9,
};
