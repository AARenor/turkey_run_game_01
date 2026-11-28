// Keyboard and mouse intent with edge-triggered actions. No game state lives here.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 720, y: 420, clicked: false };
  const blocked = new Set([
    'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight',
    'KeyE', 'KeyP', 'KeyM', 'KeyR', 'Escape', 'Enter',
  ]);

  window.addEventListener('keydown', (event) => {
    if (blocked.has(event.code)) event.preventDefault();
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => { keys.clear(); pressed.clear(); mouse.clicked = false; });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * canvas.width / rect.width;
    mouse.y = (event.clientY - rect.top) * canvas.height / rect.height;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * canvas.width / rect.width;
    mouse.y = (event.clientY - rect.top) * canvas.height / rect.height;
    mouse.clicked = true;
  });

  return {
    mouse,
    down(...codes) { return codes.some((code) => keys.has(code)); },
    anyPressed(...codes) { return codes.some((code) => pressed.has(code)); },
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}

export function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}
