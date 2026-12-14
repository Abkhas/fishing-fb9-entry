// Keyboard and pointer, read once a frame: held keys, keys pressed this frame,
// and whether the reel is held (Space or the mouse button on the canvas).
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerHeld = false;

  addEventListener('keydown', (event) => {
    if (!held.has(event.code)) pressed.add(event.code);
    held.add(event.code);
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
  });
  addEventListener('keyup', (event) => held.delete(event.code));
  addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', (event) => {
    pointerHeld = true;
    canvas.setPointerCapture?.(event.pointerId);
    canvas.focus?.();
  });
  addEventListener('pointerup', () => {
    pointerHeld = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    isDown: (code) => held.has(code),
    wasPressed: (code) => pressed.has(code),
    isReeling: () => held.has('Space') || pointerHeld,
    endFrame: () => pressed.clear(),
  };
}
