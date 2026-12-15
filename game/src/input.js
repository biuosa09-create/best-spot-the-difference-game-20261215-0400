// Mouse and keyboard, translated into the game's fixed 1280x720 logical
// space. The canvas is letterboxed into the window, so a client point is
// un-letterboxed here and everything downstream thinks in logical pixels.

import { FIELD } from './config.js';

export function createInput(canvas, { onClick, onKey, onMove }) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event);
    onClick(point.x, point.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event);
    onMove(point.x, point.y);
  });

  const GAME_KEYS = new Set([
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'Enter', ' ', 'h', 'H', 'r', 'R', 'n', 'N', 'p', 'P', 'Escape',
  ]);
  window.addEventListener('keydown', (event) => {
    if (!GAME_KEYS.has(event.key)) return;
    event.preventDefault();
    onKey(event.key);
  });
}

/** Is a logical point inside a button box from config.BUTTONS? */
export function insideBox(x, y, box) {
  return x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
}
