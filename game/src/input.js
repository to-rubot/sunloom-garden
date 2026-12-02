// Keyboard and pointer input for the garden. Held keys move the bed selection one plot at a
// time (with a small repeat delay handled by the loop), one-shot presses are queued as flags,
// number keys pick a tool, Q/E cycle the seed, N sleeps, and the pointer reports where it is
// in logical 1280x720 coordinates so a click can land on a bed, a seed row or a button.

export const ACTION_CONFIRM = 1;
export const ACTION_SLEEP = 2;
export const ACTION_PAUSE = 4;

const CONFIRM = new Set(['Space', 'Enter']);
const SLEEP = new Set(['KeyN']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas, toLogical) {
  const held = new Set();
  let actions = 0;
  let toolKey = null;
  let seedStep = 0;
  const pointer = { x: -1, y: -1, clicked: null };

  window.addEventListener('keydown', (event) => {
    held.add(event.code);
    if (CONFIRM.has(event.code)) { if (!event.repeat) actions |= ACTION_CONFIRM; }
    else if (SLEEP.has(event.code)) { if (!event.repeat) actions |= ACTION_SLEEP; }
    else if (PAUSE.has(event.code)) { if (!event.repeat) actions |= ACTION_PAUSE; }
    else if (event.code.startsWith('Digit')) toolKey = Number.parseInt(event.code.slice(5), 10);
    else if (event.code === 'KeyQ') seedStep = -1;
    else if (event.code === 'KeyE') seedStep = 1;
    else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());

  function updatePointer(event) {
    const point = toLogical(event.clientX, event.clientY);
    pointer.x = point.x; pointer.y = point.y;
  }
  canvas.addEventListener('pointermove', updatePointer);
  canvas.addEventListener('pointerdown', (event) => {
    updatePointer(event);
    pointer.clicked = { x: pointer.x, y: pointer.y };
  });

  return {
    held,
    pointer,
    takeActions() { const taken = actions; actions = 0; return taken; },
    takeToolKey() { const taken = toolKey; toolKey = null; return taken; },
    takeSeedStep() { const taken = seedStep; seedStep = 0; return taken; },
    takeClick() { const taken = pointer.clicked; pointer.clicked = null; return taken; },
  };
}
