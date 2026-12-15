// The screenshot scenes behind ?shot=start|play|combo|end. Each one stages a
// real moment of play — differences already found and ringed on both
// pictures, several still hiding, the counter showing how many remain —
// with every animation age pinned, so the same shot is the same frame on
// every load. main.js paints it twice and sets window.__shotReady.

import { SCREEN_PLAY, SCREEN_WIN } from './world.js';

function find(world, ids) {
  for (const id of ids) world.state.found.add(id);
}

export function stageShot(name, world) {
  const state = world.state;
  if (name === 'play') {
    // Mountain Cabin mid-restoration, a hint ring pulsing on the deer.
    world.loadLevel(2);
    state.screen = SCREEN_PLAY;
    find(world, ['moon', 'pine', 'scarf', 'curtain']);
    state.score = 1450;
    state.levelScore = 400;
    state.timeLeft = 58;
    state.hintsLeft = 2;
    const antlers = world.level().differences.find((d) => d.id === 'antlers');
    state.hintPulse = { x: antlers.x, y: antlers.y, age: 0.32 };
    state.message = 'Hint: look where the gold ring pulses. 4 differences left.';
    return { best: 0 };
  }
  if (name === 'combo') {
    // City Rooftops, the instant the neon sign difference is found.
    world.loadLevel(3);
    state.screen = SCREEN_PLAY;
    find(world, ['dish', 'clock', 'windows', 'awning', 'sign']);
    state.score = 2300;
    state.levelScore = 500;
    state.timeLeft = 47;
    state.hintsLeft = 3;
    const clock = world.level().differences.find((d) => d.id === 'clock');
    state.lastFound = { x: clock.x, y: clock.y, age: 0.22 };
    state.popups = [{ x: clock.x, y: clock.y - clock.r - 8, text: '+100', colour: '#3ddc84', age: 0.18 }];
    state.message = 'Found: the clock tells a different time. 4 to go.';
    return { best: 0 };
  }
  if (name === 'end') {
    // The gallery restored: Desert Oasis fully marked under the win panel.
    world.loadLevel(4);
    find(world, world.level().differences.map((d) => d.id));
    state.screen = SCREEN_WIN;
    state.score = 3860;
    state.levelScore = 940;
    state.timeLeft = 23;
    state.message = 'All five forgeries exposed!';
    return { best: 3860 };
  }
  // start (and any unknown name): Harbor at Dusk, two differences found.
  world.loadLevel(0);
  state.screen = SCREEN_PLAY;
  find(world, ['lamp', 'crate']);
  state.score = 200;
  state.levelScore = 200;
  state.timeLeft = 74;
  state.hintsLeft = 3;
  state.message = 'Two found — five to go. Click a difference on either picture.';
  return { best: 0 };
}
