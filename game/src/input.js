// Keyboard + mouse input. Edge-triggered pressed() vs held state; never gameplay.
export function createInput(canvas) {
  const held = new Set();
  const pressedQueue = [];
  const clicks = [];
  function onKeyDown(event) {
    const key = event.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(key)) event.preventDefault();
    if (!held.has(key)) pressedQueue.push(key);
    held.add(key);
  }
  function onKeyUp(event) { held.delete(event.key); }
  function onClick(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    clicks.push({ x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY });
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('click', onClick);
  function pressed(key) {
    const i = pressedQueue.indexOf(key);
    if (i === -1) return false;
    pressedQueue.splice(i, 1);
    return true;
  }
  function takeClicks() { return clicks.splice(0, clicks.length); }
  function isHeld(key) { return held.has(key); }
  return { pressed, takeClicks, isHeld };
}
