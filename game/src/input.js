// Keyboard and pointer handling. Movement is keys; the mouse aims corn decoys
// and presses the menu and restart buttons.

const MOVE_LEFT = ['KeyA', 'ArrowLeft'];
const MOVE_RIGHT = ['KeyD', 'ArrowRight'];
const MOVE_UP = ['KeyW', 'ArrowUp'];
const MOVE_DOWN = ['KeyS', 'ArrowDown'];

export function createInput(canvas) {
  const held = new Set();
  const fresh = new Set();
  const mouse = { sx: 0, sy: 0, x: 0, y: 0, down: false, clicked: false };

  const blocked = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
  window.addEventListener('keydown', (event) => {
    if (blocked.has(event.code)) event.preventDefault();
    if (!held.has(event.code)) fresh.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());

  function locate(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.sx = (event.clientX - rect.left) * canvas.width / rect.width;
    mouse.sy = (event.clientY - rect.top) * canvas.height / rect.height;
    mouse.x = mouse.sx;
    mouse.y = mouse.sy;
  }
  canvas.addEventListener('pointermove', locate);
  canvas.addEventListener('pointerdown', (event) => {
    locate(event);
    mouse.down = true;
    mouse.clicked = true;
  });
  window.addEventListener('pointerup', () => { mouse.down = false; });

  return {
    mouse,
    held,
    down: (code) => held.has(code),
    pressed: (code) => fresh.has(code),
    anyPressed: (codes) => codes.some((code) => fresh.has(code)),
    axis() {
      let x = 0;
      let y = 0;
      if (MOVE_LEFT.some((c) => held.has(c))) x -= 1;
      if (MOVE_RIGHT.some((c) => held.has(c))) x += 1;
      if (MOVE_UP.some((c) => held.has(c))) y -= 1;
      if (MOVE_DOWN.some((c) => held.has(c))) y += 1;
      const length = Math.hypot(x, y);
      return length > 0 ? { x: x / length, y: y / length } : { x: 0, y: 0 };
    },
    endFrame() {
      fresh.clear();
      mouse.clicked = false;
    },
  };
}
