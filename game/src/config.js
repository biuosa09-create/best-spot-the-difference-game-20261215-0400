// Twin Gallery — every tuning number, layout box and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The two pictures, in logical coordinates. Each is drawn in its own local
 *  580x470 space, so a difference is defined once and marked on both. */
export const PICTURES = [
  { x: 40, y: 96, width: 580, height: 470 },
  { x: 660, y: 96, width: 580, height: 470 },
];

/** Header (title, counter, timer) and footer (message, buttons) bands. */
export const HEADER = { height: 80 };
export const FOOTER = { y: 582, height: 138 };

/** Clickable footer buttons, drawn by the renderer and hit-tested by input. */
export const BUTTONS = {
  hint: { x: 40, y: 636, width: 210, height: 52, label: 'Hint  (H)' },
  restart: { x: 1030, y: 636, width: 210, height: 52, label: 'Restart level  (R)' },
  next: { x: 490, y: 470, width: 300, height: 60, label: 'Next painting  (N)' },
  again: { x: 490, y: 500, width: 300, height: 60, label: 'Play again  (Enter)' },
  start: { x: 490, y: 512, width: 300, height: 60, label: 'Start restoring  (Enter)' },
};

/** Scoring and timing. A found difference pays FIND_POINTS; a wrong click
 *  costs WRONG_POINTS and WRONG_SECONDS; a hint costs HINT_POINTS. Finishing
 *  a painting banks TIME_BONUS_PER_SECOND for every second left. */
export const FIND_POINTS = 100;
export const WRONG_POINTS = 25;
export const WRONG_SECONDS = 3;
export const HINT_POINTS = 50;
export const HINTS_PER_LEVEL = 3;
export const TIME_BONUS_PER_SECOND = 5;

/** Seconds on the clock per level (index 0 is level 1). */
export const LEVEL_SECONDS = [100, 95, 90, 85, 80];

/** How close a click must land to a difference's centre, as a multiple of
 *  the difference's own radius, to count as finding it. */
export const CLICK_TOLERANCE = 1.15;

export const PALETTE = {
  wall: '#171a26',
  wallGlow: '#232840',
  frame: '#8a6a3b',
  frameDark: '#5d4626',
  frameInner: '#2b2118',
  panel: '#22263a',
  panelEdge: '#3a4066',
  text: '#f2ead8',
  muted: '#a7abc0',
  gold: '#e8b84b',
  found: '#3ddc84',
  wrong: '#ff5d5d',
  hint: '#ffd94d',
  button: '#2e3350',
  buttonEdge: '#565f8f',
  buttonText: '#f2ead8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'twin-gallery.best';
