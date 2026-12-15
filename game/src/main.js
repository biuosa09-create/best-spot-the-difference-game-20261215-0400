// Boot and the one loop for Twin Gallery. Input arrives as clicks and keys
// in logical coordinates; the world advances by the frame's dt (clamped, so
// a hidden tab does not drain the clock); the renderer paints the result.
//
// ?shot=start|play|combo|end stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.

import { BEST_KEY, BUTTONS, FIELD } from './config.js';
import { createInput, insideBox } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { sound } from './sound.js';
import {
  createWorld,
  SCREEN_LEVEL_DONE,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TIME_UP,
  SCREEN_TITLE,
  SCREEN_WIN,
} from './world.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.1;
/** Crosshair speed for keyboard play, logical pixels per second. */
const CROSSHAIR_SPEED = 460;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const state = world.state;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit.
  }
}

let best = readBest();

function announce(message) {
  status.textContent = message;
}

/** Turn a world event into sound, announcements and best-score keeping. */
function react(event) {
  if (!event) return;
  if (event === 'found') sound.found();
  else if (event === 'wrong') sound.wrong();
  else if (event === 'hint') sound.hint();
  else if (event === 'tick') sound.tick();
  else if (event === 'level-done') sound.levelDone();
  else if (event === 'time-up') sound.timeUp();
  else if (event === 'win') {
    sound.win();
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
  } else if (event === 'restart' || event === 'next') sound.click();
  announce(state.message);
}

function confirm() {
  sound.unlock();
  if (state.screen === SCREEN_TITLE) {
    world.startGame();
    sound.click();
    announce(state.message);
  } else if (state.screen === SCREEN_LEVEL_DONE) {
    react(world.nextLevel());
  } else if (state.screen === SCREEN_TIME_UP) {
    react(world.restartLevel());
  } else if (state.screen === SCREEN_WIN) {
    world.startGame();
    sound.click();
    announce(state.message);
  } else if (state.screen === SCREEN_PAUSED) {
    react(world.togglePause());
  } else if (state.screen === SCREEN_PLAY && state.crosshair.visible) {
    react(world.clickAt(state.crosshair.x, state.crosshair.y));
  }
}

function onClick(x, y) {
  sound.unlock();
  state.crosshair.visible = false;
  if (state.screen === SCREEN_TITLE) {
    if (insideBox(x, y, BUTTONS.start)) confirm();
    return;
  }
  if (state.screen === SCREEN_LEVEL_DONE) {
    if (insideBox(x, y, BUTTONS.next)) react(world.nextLevel());
    return;
  }
  if (state.screen === SCREEN_TIME_UP) {
    if (insideBox(x, y, BUTTONS.again)) react(world.restartLevel());
    return;
  }
  if (state.screen === SCREEN_WIN) {
    if (insideBox(x, y, BUTTONS.again)) confirm();
    return;
  }
  if (state.screen === SCREEN_PAUSED) {
    react(world.togglePause());
    return;
  }
  if (insideBox(x, y, BUTTONS.hint)) {
    react(world.useHint());
    return;
  }
  if (insideBox(x, y, BUTTONS.restart)) {
    react(world.restartLevel());
    return;
  }
  react(world.clickAt(x, y));
}

const heldArrows = new Set();

function onKey(key) {
  sound.unlock();
  if (key.startsWith('Arrow')) {
    heldArrows.add(key);
    if (state.screen === SCREEN_PLAY) state.crosshair.visible = true;
    return;
  }
  if (key === 'Enter' || key === ' ') confirm();
  else if (key === 'h' || key === 'H') react(world.useHint());
  else if (key === 'r' || key === 'R') react(world.restartLevel());
  else if (key === 'n' || key === 'N') react(world.nextLevel());
  else if (key === 'p' || key === 'P' || key === 'Escape') react(world.togglePause());
}

window.addEventListener('keyup', (event) => heldArrows.delete(event.key));

function moveCrosshair(dt) {
  if (!state.crosshair.visible || heldArrows.size === 0) return;
  const step = CROSSHAIR_SPEED * dt;
  if (heldArrows.has('ArrowLeft')) state.crosshair.x -= step;
  if (heldArrows.has('ArrowRight')) state.crosshair.x += step;
  if (heldArrows.has('ArrowUp')) state.crosshair.y -= step;
  if (heldArrows.has('ArrowDown')) state.crosshair.y += step;
  state.crosshair.x = Math.max(0, Math.min(FIELD.width, state.crosshair.x));
  state.crosshair.y = Math.max(0, Math.min(FIELD.height, state.crosshair.y));
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(state, world.level(), world.remaining().length, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, {
    onClick,
    onKey,
    onMove: () => {
      state.crosshair.visible = false;
    },
  });
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    moveCrosshair(dt);
    react(world.step(dt));
    renderer.draw(state, world.level(), world.remaining().length, best);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === SCREEN_PLAY) react(world.togglePause());
  });
  announce('Twin Gallery. Press Enter or click Start restoring.');
  requestAnimationFrame(frame);
}

// A small handle for the playtest harness: the live world and its rules.
window.__game = { world, state, confirm };

if (shot) runShot(shot);
else runGame();
