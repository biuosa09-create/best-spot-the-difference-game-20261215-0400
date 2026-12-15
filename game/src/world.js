// The rules of Twin Gallery, with no drawing in them. Five paintings, each a
// pair of near-identical pictures; click a difference on either picture to
// mark it on both. A countdown per painting, hints that cost points, and a
// time bonus for finishing early. The renderer reads this state, the input
// feeds it clicks and keys, and step() advances the clock and the little
// animations (score popups, hint pulses, wrong-click flashes).
//
// Every method that changes something the player should hear about returns
// an event name (or null); main.js turns those into sounds and announcements.

import {
  CLICK_TOLERANCE,
  FIND_POINTS,
  HINTS_PER_LEVEL,
  HINT_POINTS,
  LEVEL_SECONDS,
  PICTURES,
  TIME_BONUS_PER_SECOND,
  WRONG_POINTS,
  WRONG_SECONDS,
} from './config.js';
import { LEVELS } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_LEVEL_DONE = 'level-done';
export const SCREEN_TIME_UP = 'time-up';
export const SCREEN_WIN = 'win';

export function createWorld() {
  const state = {
    screen: SCREEN_TITLE,
    levelIndex: 0,
    found: new Set(),
    score: 0,
    levelScore: 0,
    timeLeft: LEVEL_SECONDS[0],
    hintsLeft: HINTS_PER_LEVEL,
    message: '',
    // Transient animation state, all in picture-local coordinates.
    popups: [], // {x, y, text, colour, age}
    wrongFlash: null, // {picture, x, y, age}
    hintPulse: null, // {x, y, age}
    lastFound: null, // {x, y, age} — the freshest marker, for a burst ring
    crosshair: { x: 640, y: 330, visible: false },
    elapsed: 0,
    tickedSecond: -1,
  };

  const level = () => LEVELS[state.levelIndex];
  const remaining = () => level().differences.filter((d) => !state.found.has(d.id));

  function loadLevel(index) {
    state.levelIndex = index;
    state.found = new Set();
    state.levelScore = 0;
    state.timeLeft = LEVEL_SECONDS[index];
    state.hintsLeft = HINTS_PER_LEVEL;
    state.popups = [];
    state.wrongFlash = null;
    state.hintPulse = null;
    state.lastFound = null;
    state.tickedSecond = -1;
    state.message = `${level().name} — find ${level().differences.length} differences.`;
  }

  function startGame() {
    state.score = 0;
    loadLevel(0);
    state.screen = SCREEN_PLAY;
  }

  /** Which picture a logical point falls in, and where in picture-local
   *  coordinates; null when it falls outside both. */
  function locate(x, y) {
    for (let i = 0; i < PICTURES.length; i += 1) {
      const p = PICTURES[i];
      if (x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height) {
        return { picture: i, x: x - p.x, y: y - p.y };
      }
    }
    return null;
  }

  function finishLevel() {
    const bonus = Math.ceil(state.timeLeft) * TIME_BONUS_PER_SECOND;
    state.score += bonus;
    state.levelScore += bonus;
    state.message = `Painting restored! Time bonus +${bonus}.`;
    if (state.levelIndex === LEVELS.length - 1) {
      state.screen = SCREEN_WIN;
      return 'win';
    }
    state.screen = SCREEN_LEVEL_DONE;
    return 'level-done';
  }

  /** A click (or crosshair confirm) at logical coordinates. */
  function clickAt(x, y) {
    if (state.screen !== SCREEN_PLAY) return null;
    const hit = locate(x, y);
    if (!hit) return null;
    // The nearest still-unfound difference within reach wins the click.
    let best = null;
    let bestDist = Infinity;
    for (const d of remaining()) {
      const dist = Math.hypot(d.x - hit.x, d.y - hit.y);
      if (dist <= d.r * CLICK_TOLERANCE && dist < bestDist) {
        best = d;
        bestDist = dist;
      }
    }
    if (best) {
      state.found.add(best.id);
      state.score += FIND_POINTS;
      state.levelScore += FIND_POINTS;
      state.lastFound = { x: best.x, y: best.y, age: 0 };
      state.popups.push({ x: best.x, y: best.y - best.r - 8, text: `+${FIND_POINTS}`, colour: '#3ddc84', age: 0 });
      if (state.hintPulse && Math.hypot(state.hintPulse.x - best.x, state.hintPulse.y - best.y) < 4) state.hintPulse = null;
      const left = remaining().length;
      state.message = left === 0 ? `Found: ${best.label}.` : `Found: ${best.label}. ${left} to go.`;
      if (left === 0) return finishLevel();
      return 'found';
    }
    // A click on an already-found difference is forgiven; anywhere else in a
    // picture is a wrong guess.
    for (const d of level().differences) {
      if (state.found.has(d.id) && Math.hypot(d.x - hit.x, d.y - hit.y) <= d.r * CLICK_TOLERANCE) {
        state.message = 'Already found that one.';
        return null;
      }
    }
    state.score = Math.max(0, state.score - WRONG_POINTS);
    state.levelScore -= WRONG_POINTS;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_SECONDS);
    state.wrongFlash = { picture: hit.picture, x: hit.x, y: hit.y, age: 0 };
    state.popups.push({ x: hit.x, y: hit.y - 26, text: `-${WRONG_POINTS}`, colour: '#ff5d5d', age: 0 });
    state.message = `No difference there. -${WRONG_POINTS} points, -${WRONG_SECONDS}s.`;
    if (state.timeLeft <= 0) {
      state.screen = SCREEN_TIME_UP;
      state.message = 'Time up — the forger keeps this one. Try again?';
      return 'time-up';
    }
    return 'wrong';
  }

  function useHint() {
    if (state.screen !== SCREEN_PLAY) return null;
    const left = remaining();
    if (left.length === 0) return null;
    if (state.hintsLeft <= 0) {
      state.message = 'No hints left on this painting.';
      return null;
    }
    state.hintsLeft -= 1;
    state.score = Math.max(0, state.score - HINT_POINTS);
    state.levelScore -= HINT_POINTS;
    // Point at the unfound difference nearest the top-left, so a hint is
    // deterministic for a given state (and for the screenshot scenes).
    const target = [...left].sort((a, b) => a.y - b.y || a.x - b.x)[0];
    state.hintPulse = { x: target.x, y: target.y, age: 0 };
    state.message = `Hint (-${HINT_POINTS}): look where the gold ring pulses. ${state.hintsLeft} hints left.`;
    return 'hint';
  }

  function restartLevel() {
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_WIN) return null;
    state.score -= state.levelScore;
    loadLevel(state.levelIndex);
    state.screen = SCREEN_PLAY;
    return 'restart';
  }

  function nextLevel() {
    if (state.screen !== SCREEN_LEVEL_DONE) return null;
    loadLevel(state.levelIndex + 1);
    state.screen = SCREEN_PLAY;
    return 'next';
  }

  function togglePause() {
    if (state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_PAUSED;
      return 'pause';
    }
    if (state.screen === SCREEN_PAUSED) {
      state.screen = SCREEN_PLAY;
      return 'resume';
    }
    return null;
  }

  /** Advance timers and animations by dt seconds. Returns an event name. */
  function step(dt) {
    state.elapsed += dt;
    for (const popup of state.popups) popup.age += dt;
    state.popups = state.popups.filter((p) => p.age < 1.15);
    if (state.wrongFlash) {
      state.wrongFlash.age += dt;
      if (state.wrongFlash.age > 0.55) state.wrongFlash = null;
    }
    if (state.hintPulse) {
      state.hintPulse.age += dt;
      if (state.hintPulse.age > 2.2) state.hintPulse = null;
    }
    if (state.lastFound) {
      state.lastFound.age += dt;
      if (state.lastFound.age > 0.9) state.lastFound = null;
    }
    if (state.screen !== SCREEN_PLAY) return null;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = SCREEN_TIME_UP;
      state.message = 'Time up — the forger keeps this one. Try again?';
      return 'time-up';
    }
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole !== state.tickedSecond) {
      state.tickedSecond = whole;
      return 'tick';
    }
    return null;
  }

  return {
    state,
    level,
    remaining,
    startGame,
    loadLevel,
    clickAt,
    useHint,
    restartLevel,
    nextLevel,
    togglePause,
    step,
  };
}
