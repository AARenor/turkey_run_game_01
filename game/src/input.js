// Keyboard and mouse intent. No game rules live here: just the current buttons and one-shot presses.
const held = new Set();
const pressed = new Set();
const tracked = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS',
  'Space', 'ShiftLeft', 'ShiftRight', 'KeyE', 'KeyF', 'KeyH', 'KeyM', 'KeyP', 'Enter', 'KeyR',
]);

export function createInput(canvas) {
  function onKeyDown(event) {
    if (!tracked.has(event.code)) return;
    event.preventDefault();
    if (!held.has(event.code)) pressed.add(event.code);
    held.add(event.code);
  }

  function onKeyUp(event) {
    if (!tracked.has(event.code)) return;
    event.preventDefault();
    held.delete(event.code);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    pressed.add('Pointer');
  });

  return {
    isDown(code) { return held.has(code); },
    wasPressed(code) { return pressed.has(code); },
    left() { return held.has('ArrowLeft') || held.has('KeyA'); },
    right() { return held.has('ArrowRight') || held.has('KeyD'); },
    slow() { return held.has('ArrowDown') || held.has('KeyS'); },
    sprint() { return held.has('ShiftLeft') || held.has('ShiftRight'); },
    jumpPressed() { return pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW'); },
    slidePressed() { return pressed.has('ArrowDown') || pressed.has('KeyS'); },
    hidePressed() { return pressed.has('KeyH') || pressed.has('KeyE'); },
    decoyPressed() { return pressed.has('Pointer') || pressed.has('KeyF'); },
    clearFrame() { pressed.clear(); },
  };
}
