// The five paintings of the Twin Gallery. Each level is one painter function
// run twice into the 580x470 picture space: once with an empty set of changes
// (the original) and once with every difference id in the set (the forger's
// copy). Because both sides run the same code, the pictures differ exactly
// where a difference says they do — nowhere else. Scatter (stars, waves,
// speckles) comes from a seeded random source, fixed per level, so a pair is
// identical on every load and in every screenshot.

import { createRandom } from './random.js';

export const PICTURE_W = 580;
export const PICTURE_H = 470;

// ---- small painting helpers -------------------------------------------------

function gradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, colour, rotation = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function box(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function roundBox(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function stroke(ctx, points, colour, width, cap = 'round') {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
}

function cloud(ctx, x, y, scale, colour) {
  ellipse(ctx, x, y, 46 * scale, 17 * scale, colour);
  ellipse(ctx, x - 30 * scale, y + 5 * scale, 30 * scale, 13 * scale, colour);
  ellipse(ctx, x + 32 * scale, y + 5 * scale, 32 * scale, 14 * scale, colour);
  ellipse(ctx, x + 2 * scale, y - 11 * scale, 30 * scale, 15 * scale, colour);
}

function gull(ctx, x, y, scale, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

function pine(ctx, x, baseY, height, colour, trunk = '#4a3421') {
  box(ctx, x - 3, baseY - height * 0.16, 6, height * 0.16, trunk);
  const tiers = 3;
  for (let i = 0; i < tiers; i += 1) {
    const w = height * (0.42 - i * 0.1);
    const topY = baseY - height * (0.32 + i * 0.26);
    const botY = baseY - height * (0.1 + i * 0.24);
    poly(ctx, [[x - w / 2, botY], [x + w / 2, botY], [x, topY]], colour);
  }
}

// ---- level 1: Harbor at Dusk ------------------------------------------------

function paintHarbor(ctx, changed) {
  const rng = createRandom(101);
  // Sky and sun.
  box(ctx, 0, 0, PICTURE_W, 306, gradient(ctx, 0, 306, [[0, '#2c2850'], [0.55, '#8a4a6b'], [1, '#f2a65a']]));
  const sunY = changed.has('sun') ? 228 : 266;
  const sunColour = changed.has('sun') ? '#ffe9b8' : '#ffd98a';
  disc(ctx, 150, sunY, 58, 'rgba(255, 190, 110, 0.35)');
  disc(ctx, 150, sunY, 44, sunColour);
  // Distant headland.
  poly(ctx, [[0, 306], [0, 282], [90, 268], [190, 288], [300, 306]], '#46355e');
  poly(ctx, [[580, 306], [580, 276], [500, 262], [420, 290], [360, 306]], '#3d2f55');
  // Gulls.
  gull(ctx, 84, 84, 1, '#2c2440');
  gull(ctx, 150, 58, 0.8, '#2c2440');
  gull(ctx, 238, 96, 0.9, '#332a4a');
  if (!changed.has('gull')) gull(ctx, 330, 112, 1.05, '#2c2440');
  gull(ctx, 420, 70, 0.75, '#332a4a');
  // Sea.
  box(ctx, 0, 306, PICTURE_W, PICTURE_H - 306, gradient(ctx, 306, PICTURE_H, [[0, '#7a5570'], [0.25, '#33506e'], [1, '#152a42']]));
  // Sun glitter on the water.
  for (let i = 0; i < 46; i += 1) {
    const y = 312 + rng.next() * 120;
    const spread = 12 + (y - 306) * 0.55;
    const x = 150 + (rng.next() - 0.5) * 2 * spread;
    const w = 8 + rng.next() * 26;
    box(ctx, x - w / 2, y, w, 2.4, `rgba(255, 205, 130, ${0.25 + rng.next() * 0.5})`);
  }
  // Wave strokes.
  ctx.strokeStyle = 'rgba(190, 220, 245, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i += 1) {
    const x = rng.next() * PICTURE_W;
    const y = 318 + rng.next() * 140;
    const w = 14 + rng.next() * 30;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3.5, x + w, y);
    ctx.stroke();
  }
  // Lighthouse on its rocks, right side.
  poly(ctx, [[428, 470], [452, 408], [512, 396], [552, 424], [580, 470]], '#2a2438');
  poly(ctx, [[452, 408], [512, 396], [536, 420], [470, 428]], '#3a3350');
  const towerX = 486;
  poly(ctx, [[towerX - 21, 404], [towerX + 21, 404], [towerX + 14, 196], [towerX - 14, 196]], '#e8e2d4');
  for (const bandY of [356, 296, 236]) {
    const t = (404 - bandY) / (404 - 196);
    const half = 21 - t * 7;
    poly(ctx, [[towerX - half, bandY], [towerX + half, bandY], [towerX + half + 1.6, bandY - 30], [towerX - half - 1.6, bandY - 30]], '#c8433c');
  }
  box(ctx, towerX - 17, 182, 34, 16, '#2c2440'); // gallery
  if (!changed.has('lamp')) {
    // Lit lamp and its beam sweeping left over the water.
    poly(ctx, [[towerX - 8, 158], [towerX - 8, 176], [120, 300], [86, 262]], 'rgba(255, 232, 160, 0.20)');
    disc(ctx, towerX, 166, 17, 'rgba(255, 232, 160, 0.55)');
    disc(ctx, towerX, 166, 9, '#ffeeb0');
  } else {
    disc(ctx, towerX, 166, 9, '#5a5470');
  }
  box(ctx, towerX - 11, 152, 22, 30, 'rgba(44, 36, 64, 0.0)');
  stroke(ctx, [[towerX - 11, 182], [towerX - 11, 152], [towerX + 11, 152], [towerX + 11, 182]], '#2c2440', 3);
  poly(ctx, [[towerX - 15, 152], [towerX + 15, 152], [towerX, 128]], '#8a3230');
  box(ctx, towerX - 6, 372, 12, 32, '#3a2c20'); // door
  // Big sailboat, centre-left.
  const boatX = 252;
  stroke(ctx, [[boatX, 392], [boatX, 268]], '#3a2c20', 4);
  poly(ctx, [[boatX + 4, 276], [boatX + 4, 384], [boatX + 62, 384]], '#f4ecd8'); // mainsail
  if (!changed.has('sail-stripe')) {
    poly(ctx, [[boatX + 4, 322], [boatX + 34, 322], [boatX + 44, 344], [boatX + 4, 344]], '#c8433c');
  }
  poly(ctx, [[boatX - 4, 286], [boatX - 4, 384], [boatX - 46, 384]], '#e2d6ba'); // jib
  poly(ctx, [[boatX - 58, 392], [boatX + 70, 392], [boatX + 50, 414], [boatX - 38, 414]], '#6e3b2a');
  box(ctx, boatX - 58, 388, 128, 6, '#8a5a34');
  ellipse(ctx, boatX + 6, 424, 74, 7, 'rgba(20, 30, 50, 0.45)');
  // Small boat with a flag, centre-right.
  const dinghyX = 368;
  stroke(ctx, [[dinghyX, 408], [dinghyX, 338]], '#3a2c20', 3.4);
  poly(ctx, [[dinghyX, 338], [dinghyX + 30, 346], [dinghyX, 356]], changed.has('flag') ? '#2a9d8f' : '#c8433c');
  poly(ctx, [[dinghyX + 3, 356], [dinghyX + 3, 402], [dinghyX + 38, 402]], '#efe3c8');
  poly(ctx, [[dinghyX - 34, 406], [dinghyX + 46, 406], [dinghyX + 32, 424], [dinghyX - 20, 424]], '#33506e');
  ellipse(ctx, dinghyX + 6, 432, 48, 6, 'rgba(20, 30, 50, 0.45)');
  // Buoy.
  const buoyColour = changed.has('buoy') ? '#2a9d8f' : '#c8433c';
  poly(ctx, [[404, 446], [428, 446], [422, 424], [410, 424]], buoyColour);
  box(ctx, 407, 432, 18, 6, '#f4ecd8');
  ellipse(ctx, 416, 450, 22, 4.5, 'rgba(190, 220, 245, 0.4)');
  // Dock with crates and barrels, bottom-left foreground.
  poly(ctx, [[0, 470], [0, 438], [196, 430], [226, 470]], '#4a3421');
  for (let i = 0; i < 6; i += 1) stroke(ctx, [[6 + i * 34, 440], [16 + i * 36, 468]], '#38271a', 3);
  const crate = (x, y, s) => {
    box(ctx, x, y, s, s, '#9a6b3a');
    stroke(ctx, [[x, y], [x + s, y + s]], '#77522a', 3);
    stroke(ctx, [[x + s, y], [x, y + s]], '#77522a', 3);
    stroke(ctx, [[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]], '#77522a', 3);
  };
  crate(28, 398, 40);
  crate(72, 404, 34);
  if (!changed.has('crate')) crate(44, 362, 36);
  const barrel = (x, y) => {
    roundBox(ctx, x, y, 30, 42, 8, '#7a4a2a');
    box(ctx, x, y + 9, 30, 5, '#54331d');
    box(ctx, x, y + 28, 30, 5, '#54331d');
  };
  barrel(122, 396);
  barrel(156, 402);
}

// ---- level 2: Cottage Garden ------------------------------------------------

function paintCottage(ctx, changed) {
  const rng = createRandom(202);
  box(ctx, 0, 0, PICTURE_W, 300, gradient(ctx, 0, 300, [[0, '#7ec8e8'], [1, '#cdeef7']]));
  // Sun with rays, top-left.
  ctx.strokeStyle = 'rgba(255, 205, 80, 0.8)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(66 + Math.cos(a) * 40, 62 + Math.sin(a) * 40);
    ctx.lineTo(66 + Math.cos(a) * 56, 62 + Math.sin(a) * 56);
    ctx.stroke();
  }
  disc(ctx, 66, 62, 32, '#ffd94d');
  disc(ctx, 66, 62, 26, '#ffe98a');
  cloud(ctx, 250, 66, 1, 'rgba(255,255,255,0.92)');
  cloud(ctx, 470, 96, 0.8, 'rgba(255,255,255,0.85)');
  if (!changed.has('cloud')) cloud(ctx, 392, 48, 0.62, 'rgba(255,255,255,0.9)');
  // Hills and lawn.
  ellipse(ctx, 90, 330, 300, 90, '#8fd07a');
  ellipse(ctx, 510, 340, 320, 100, '#7cc468');
  box(ctx, 0, 330, PICTURE_W, PICTURE_H - 330, gradient(ctx, 330, PICTURE_H, [[0, '#79c25e'], [1, '#4e9440']]));
  // Cottage, centre-left.
  const hx = 128;
  const hy = 196;
  box(ctx, hx, hy, 196, 142, '#f7efdc'); // walls
  box(ctx, hx, hy + 128, 196, 14, '#d9c9a8');
  poly(ctx, [[hx - 18, hy + 6], [hx + 214, hy + 6], [hx + 98, hy - 74]], '#b5542f'); // roof
  poly(ctx, [[hx - 18, hy + 6], [hx + 214, hy + 6], [hx + 196, hy + 20], [hx, hy + 20]], '#9a4526');
  box(ctx, hx + 138, hy - 66, 30, 52, '#a08b74'); // chimney
  box(ctx, hx + 134, hy - 72, 38, 10, '#8a7660');
  const puffs = changed.has('smoke') ? 1 : 3;
  for (let i = 0; i < puffs; i += 1) {
    ellipse(ctx, hx + 156 + i * 17, hy - 88 - i * 21, 13 + i * 5, 10 + i * 4, `rgba(255,255,255,${0.85 - i * 0.18})`);
  }
  // Door.
  roundBox(ctx, hx + 78, hy + 62, 42, 80, 16, changed.has('door') ? '#c8433c' : '#2a7d8f');
  disc(ctx, hx + 110, hy + 104, 4, '#ffd94d');
  // Windows: left one is the difference (lit vs dark), right one always curtained.
  const windowPane = (x, y, fill) => {
    box(ctx, x - 4, y - 4, 48, 56, '#8a6a4a');
    box(ctx, x, y, 40, 48, fill);
    stroke(ctx, [[x + 20, y], [x + 20, y + 48]], '#8a6a4a', 4);
    stroke(ctx, [[x, y + 24], [x + 40, y + 24]], '#8a6a4a', 4);
    box(ctx, x - 7, y + 52, 54, 7, '#a07a52');
  };
  windowPane(hx + 22, hy + 44, changed.has('window') ? '#4a5a6e' : '#ffd94d');
  windowPane(hx + 138, hy + 44, '#bfe3f2');
  // Path from the door.
  poly(ctx, [[hx + 82, hy + 142], [hx + 116, hy + 142], [hx + 150, 470], [hx + 40, 470]], '#e4d3ac');
  for (let i = 0; i < 5; i += 1) ellipse(ctx, hx + 99 + (i % 2 ? 9 : -9), hy + 158 + i * 24, 17, 7, '#cdbb92');
  // Apple tree, right.
  const tx = 468;
  poly(ctx, [[tx - 11, 352], [tx + 11, 352], [tx + 6, 252], [tx - 6, 252]], '#6e4a2a');
  stroke(ctx, [[tx, 282], [tx - 44, 238]], '#6e4a2a', 9);
  stroke(ctx, [[tx, 272], [tx + 48, 232]], '#6e4a2a', 9);
  for (const [cx, cy, r] of [[tx, 196, 74], [tx - 58, 228, 50], [tx + 58, 226, 52], [tx - 24, 160, 46], [tx + 34, 158, 44]]) {
    disc(ctx, cx, cy, r, '#3f8f3a');
  }
  for (const [cx, cy, r] of [[tx - 30, 186, 40], [tx + 40, 200, 36], [tx, 150, 34]]) disc(ctx, cx, cy, r, '#4da845');
  const appleSpots = [[tx - 52, 210], [tx - 14, 168], [tx - 70, 248], [tx + 6, 226], [tx + 30, 182], [tx + 66, 232], [tx + 48, 140]];
  const apples = changed.has('apples') ? appleSpots.slice(0, 4) : appleSpots;
  for (const [ax, ay] of apples) {
    disc(ctx, ax, ay, 8, '#d93a2e');
    disc(ctx, ax - 2.5, ay - 2.5, 2.6, '#ff9a8a');
  }
  // Picket fence across the middle.
  const fenceY = 356;
  box(ctx, 0, fenceY + 16, PICTURE_W, 7, '#e8e0cc');
  box(ctx, 0, fenceY + 38, PICTURE_W, 7, '#e8e0cc');
  for (let x = 8; x < PICTURE_W; x += 34) {
    if (changed.has('picket') && x > 330 && x < 370) continue; // the missing picket
    poly(ctx, [[x, fenceY + 52], [x, fenceY + 8], [x + 8, fenceY], [x + 16, fenceY + 8], [x + 16, fenceY + 52]], '#f4eedd');
  }
  // Sunflowers, left foreground.
  for (const [fx, fy] of [[36, 396], [74, 414], [20, 432]]) {
    stroke(ctx, [[fx, 470], [fx, fy + 16]], '#3f7d34', 5);
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ellipse(ctx, fx + Math.cos(a) * 15, fy + Math.sin(a) * 15, 9, 5.5, '#f7b731', a);
    }
    disc(ctx, fx, fy, 11, '#6e4a1f');
  }
  // Tulip beds along the bottom; the right patch changes colour.
  const tulip = (x, y, colour) => {
    stroke(ctx, [[x, y + 22], [x, y + 6]], '#3f7d34', 3.4);
    poly(ctx, [[x - 7, y - 8], [x - 7, y + 6], [x, y + 10], [x + 7, y + 6], [x + 7, y - 8], [x + 3, y - 2], [x, y - 9], [x - 3, y - 2]], colour);
  };
  for (let i = 0; i < 9; i += 1) tulip(120 + i * 26 + rng.range(-4, 4), 436 + (i % 2) * 12, ['#e85d8a', '#f2f2f2', '#e85d8a'][i % 3]);
  const patchColour = changed.has('flowers') ? '#f7b731' : '#e85d8a';
  for (let i = 0; i < 7; i += 1) tulip(404 + i * 26 + rng.range(-4, 4), 438 + (i % 2) * 12, patchColour);
  // Grass speckles.
  ctx.strokeStyle = 'rgba(40, 110, 40, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i += 1) {
    const x = rng.next() * PICTURE_W;
    const y = 352 + rng.next() * 112;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + rng.range(-3, 3), y - 7);
    ctx.stroke();
  }
  // Cat sitting on the path (absent in the copy).
  if (!changed.has('cat')) {
    const cx = 292;
    const cy = 424;
    ellipse(ctx, cx, cy, 21, 16, '#e8873a'); // body
    disc(ctx, cx + 4, cy - 20, 13, '#e8873a'); // head
    poly(ctx, [[cx - 6, cy - 30], [cx - 3, cy - 42], [cx + 3, cy - 31]], '#e8873a');
    poly(ctx, [[cx + 8, cy - 31], [cx + 14, cy - 42], [cx + 16, cy - 29]], '#e8873a');
    ctx.strokeStyle = '#e8873a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 8);
    ctx.quadraticCurveTo(cx - 36, cy + 2, cx - 32, cy - 18);
    ctx.stroke();
    disc(ctx, cx, cy - 21, 2.2, '#2c2440');
    disc(ctx, cx + 9, cy - 21, 2.2, '#2c2440');
    stroke(ctx, [[cx - 12, cy - 6], [cx - 4, cy - 4]], '#c96a28', 3.4);
    stroke(ctx, [[cx + 12, cy - 4], [cx + 18, cy - 6]], '#c96a28', 3.4);
  }
}

// ---- level 3: Mountain Cabin ------------------------------------------------

function paintCabin(ctx, changed) {
  const rng = createRandom(303);
  box(ctx, 0, 0, PICTURE_W, 330, gradient(ctx, 0, 330, [[0, '#0e1430'], [0.7, '#1d2a52'], [1, '#2c3d6e']]));
  // Stars.
  for (let i = 0; i < 130; i += 1) {
    const x = rng.next() * PICTURE_W;
    const y = rng.next() * 250;
    disc(ctx, x, y, rng.range(0.8, 2.1), `rgba(255,255,240,${rng.range(0.35, 0.95)})`);
  }
  if (!changed.has('shooting-star')) {
    stroke(ctx, [[96, 62], [168, 104]], 'rgba(255,255,240,0.9)', 3);
    stroke(ctx, [[96, 62], [150, 96]], 'rgba(255,255,240,0.45)', 6);
    disc(ctx, 96, 62, 4, '#ffffff');
  }
  // Moon: full in the original, crescent in the copy.
  disc(ctx, 492, 74, 40, 'rgba(240,240,210,0.18)');
  disc(ctx, 492, 74, 30, '#f2ecd8');
  disc(ctx, 480, 64, 6, '#ddd5ba');
  disc(ctx, 502, 86, 4.5, '#ddd5ba');
  disc(ctx, 496, 58, 3.5, '#e6dfc6');
  if (changed.has('moon')) disc(ctx, 474, 66, 26, '#141c3c');
  // Snow peaks.
  const peak = (points, snowPoints) => {
    poly(ctx, points, '#33436e');
    poly(ctx, snowPoints, '#eef2fa');
  };
  peak([[0, 330], [120, 150], [250, 330]], [[92, 196], [120, 150], [150, 198], [134, 186], [118, 202], [104, 188]]);
  peak([[170, 330], [330, 118], [480, 330]], [[296, 168], [330, 118], [366, 170], [346, 156], [328, 176], [310, 158]]);
  peak([[400, 330], [512, 196], [580, 268], [580, 330]], [[488, 228], [512, 196], [538, 230], [524, 220], [510, 234], [498, 222]]);
  // Snowfield and frozen lake.
  box(ctx, 0, 330, PICTURE_W, PICTURE_H - 330, gradient(ctx, 330, PICTURE_H, [[0, '#dfe8f6'], [1, '#b9cbe4']]));
  ellipse(ctx, 290, 428, 250, 40, '#a8c4e2');
  ellipse(ctx, 290, 424, 232, 34, '#bcd4ee');
  for (let i = 0; i < 22; i += 1) {
    const x = 90 + rng.next() * 400;
    const y = 404 + rng.next() * 44;
    box(ctx, x, y, rng.range(10, 42), 2.2, `rgba(255,255,255,${rng.range(0.3, 0.7)})`);
  }
  if (!changed.has('lake-crack')) {
    stroke(ctx, [[210, 420], [258, 432], [300, 428], [348, 442]], 'rgba(90,130,175,0.85)', 2.4);
    stroke(ctx, [[258, 432], [276, 450]], 'rgba(90,130,175,0.85)', 2);
    stroke(ctx, [[300, 428], [322, 414]], 'rgba(90,130,175,0.85)', 2);
  }
  // Pine forest band.
  const pines = [[26, 356, 92], [66, 362, 118], [108, 354, 84], [404, 358, 104], [446, 352, 80], [540, 360, 112], [572, 354, 86]];
  for (const [x, y, h] of pines) {
    if (changed.has('pine') && x === 66) continue; // the missing pine
    pine(ctx, x, y, h, '#1d3a34');
    pine(ctx, x, y - h * 0.52, h * 0.34, 'rgba(238,242,250,0.5)');
  }
  // Cabin, centre.
  const cx = 196;
  const cy = 292;
  box(ctx, cx, cy, 168, 86, '#6e4a2a');
  for (let i = 0; i < 5; i += 1) box(ctx, cx, cy + 14 + i * 16, 168, 3, '#59391f');
  poly(ctx, [[cx - 16, cy + 4], [cx + 184, cy + 4], [cx + 84, cy - 58]], '#4a3421');
  poly(ctx, [[cx - 16, cy + 4], [cx + 184, cy + 4], [cx + 168, cy - 8], [cx, cy - 8]], '#eef2fa'); // snow on roof edge
  box(ctx, cx + 122, cy - 52, 24, 40, '#7a5a3a'); // chimney
  const smokePuffs = changed.has('smoke') ? 1 : 3;
  for (let i = 0; i < smokePuffs; i += 1) {
    ellipse(ctx, cx + 136 + i * 13, cy - 64 - i * 17, 10 + i * 4, 8 + i * 3, `rgba(230,236,248,${0.8 - i * 0.16})`);
  }
  // Window: warm light with curtains open, or curtained shut in the copy.
  box(ctx, cx + 24, cy + 26, 46, 42, '#4a3421');
  if (changed.has('curtain')) {
    box(ctx, cx + 28, cy + 30, 38, 34, '#7a3b4a');
    stroke(ctx, [[cx + 38, cy + 30], [cx + 38, cy + 64]], '#5f2c39', 4);
    stroke(ctx, [[cx + 56, cy + 30], [cx + 56, cy + 64]], '#5f2c39', 4);
  } else {
    box(ctx, cx + 28, cy + 30, 38, 34, '#ffd94d');
    poly(ctx, [[cx + 28, cy + 30], [cx + 40, cy + 30], [cx + 34, cy + 64], [cx + 28, cy + 64]], '#b5542f');
    poly(ctx, [[cx + 66, cy + 30], [cx + 54, cy + 30], [cx + 60, cy + 64], [cx + 66, cy + 64]], '#b5542f');
    disc(ctx, cx + 47, cy + 47, 15, 'rgba(255, 217, 77, 0.35)');
  }
  roundBox(ctx, cx + 102, cy + 24, 40, 62, 6, '#54331d'); // door
  disc(ctx, cx + 134, cy + 56, 3.6, '#ffd94d');
  ellipse(ctx, cx + 84, cy + 92, 110, 10, 'rgba(140,165,200,0.55)'); // snow shadow
  // Snowman, left foreground.
  const sx = 118;
  disc(ctx, sx, 428, 30, '#f4f7fc');
  disc(ctx, sx, 386, 21, '#f7fafd');
  disc(ctx, sx, 356, 15, '#ffffff');
  disc(ctx, sx - 5, 352, 2.4, '#2c2440');
  disc(ctx, sx + 5, 352, 2.4, '#2c2440');
  poly(ctx, [[sx, 356], [sx + 22, 360], [sx, 362]], '#e8873a'); // carrot
  box(ctx, sx - 14, 366, 28, 8, changed.has('scarf') ? '#2a9d8f' : '#c8433c'); // scarf
  box(ctx, sx + 8, 372, 9, 22, changed.has('scarf') ? '#2a9d8f' : '#c8433c');
  stroke(ctx, [[sx - 18, 388], [sx - 44, 368]], '#6e4a2a', 4.4);
  stroke(ctx, [[sx + 18, 388], [sx + 42, 372]], '#6e4a2a', 4.4);
  disc(ctx, sx, 382, 3, '#2c2440');
  disc(ctx, sx, 394, 3, '#2c2440');
  // Deer, right foreground.
  const dx = 470;
  const dy = 398;
  ellipse(ctx, dx, dy, 42, 24, '#8a5a34'); // body
  poly(ctx, [[dx + 30, dy - 12], [dx + 52, dy - 44], [dx + 64, dy - 38], [dx + 42, dy - 4]], '#8a5a34'); // neck
  ellipse(ctx, dx + 62, dy - 44, 15, 10, '#96683e', -0.5); // head
  disc(ctx, dx + 74, dy - 40, 3.4, '#2c1c10'); // nose
  disc(ctx, dx + 60, dy - 48, 2.6, '#2c1c10'); // eye
  if (!changed.has('antlers')) {
    stroke(ctx, [[dx + 54, dy - 52], [dx + 44, dy - 78]], '#c9b18a', 4);
    stroke(ctx, [[dx + 48, dy - 66], [dx + 34, dy - 74]], '#c9b18a', 3.2);
    stroke(ctx, [[dx + 45, dy - 74], [dx + 46, dy - 88]], '#c9b18a', 3.2);
    stroke(ctx, [[dx + 62, dy - 54], [dx + 58, dy - 80]], '#c9b18a', 4);
    stroke(ctx, [[dx + 59, dy - 68], [dx + 48, dy - 80]], '#c9b18a', 3.2);
  }
  for (const lx of [dx - 30, dx - 16, dx + 22, dx + 34]) {
    stroke(ctx, [[lx, dy + 16], [lx - 2, dy + 52]], '#7a4e2c', 6);
  }
  ellipse(ctx, dx - 42, dy - 8, 9, 13, '#e8dcc4', 0.5); // tail
  ellipse(ctx, dx, dy + 56, 52, 7, 'rgba(140,165,200,0.55)');
}

// ---- level 4: City Rooftops -------------------------------------------------

function paintCity(ctx, changed) {
  const rng = createRandom(404);
  box(ctx, 0, 0, PICTURE_W, 320, gradient(ctx, 0, 320, [[0, '#26264e'], [0.6, '#6e4468'], [1, '#e88a5a']]));
  // Early stars and a low moon sliver.
  for (let i = 0; i < 50; i += 1) disc(ctx, rng.next() * PICTURE_W, rng.next() * 130, rng.range(0.7, 1.7), `rgba(255,255,240,${rng.range(0.25, 0.8)})`);
  disc(ctx, 66, 58, 19, '#f2ecd8');
  disc(ctx, 76, 52, 16, '#2c2c54');
  // Far skyline with pinprick windows.
  const skyline = [[0, 238, 54], [58, 206, 44], [106, 252, 60], [392, 222, 52], [448, 196, 46], [498, 240, 82]];
  for (const [x, top, w] of skyline) {
    box(ctx, x, top, w, 470 - top, '#3a3560');
    for (let wy = top + 14; wy < 440; wy += 22) {
      for (let wx = x + 8; wx < x + w - 8; wx += 16) {
        if (rng.next() < 0.42) box(ctx, wx, wy, 7, 10, `rgba(255, 217, 130, ${rng.range(0.5, 0.95)})`);
      }
    }
  }
  // Near buildings: left, middle (tallest), right.
  const building = (x, top, w, colour, edge) => {
    box(ctx, x, top, w, 470 - top, colour);
    box(ctx, x, top, w, 10, edge);
    box(ctx, x, top, 5, 470 - top, 'rgba(0,0,0,0.18)');
  };
  building(18, 216, 176, '#5a4460', '#6e5474');
  building(208, 152, 180, '#6e4a52', '#845a62');
  building(402, 244, 164, '#4a4a6e', '#5c5c84');
  // Window grids. The left building's middle block is the 'windows' difference.
  const windowGrid = (x, top, cols, rows, litFn) => {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const wx = x + 18 + c * 38;
        const wy = top + 26 + r * 44;
        box(ctx, wx - 2, wy - 2, 24, 32, 'rgba(20,18,36,0.55)');
        box(ctx, wx, wy, 20, 28, litFn(c, r) ? '#ffd98a' : '#2c2c48');
      }
    }
  };
  const leftLit = (c, r) => {
    const block = c >= 1 && c <= 2 && r >= 1 && r <= 2;
    if (block) return !changed.has('windows');
    return (c * 7 + r * 3) % 4 !== 0;
  };
  windowGrid(18, 216, 4, 4, leftLit);
  windowGrid(208, 240, 4, 4, (c, r) => (c * 5 + r * 11) % 3 !== 0);
  windowGrid(402, 330, 4, 2, (c, r) => (c * 3 + r * 7) % 4 !== 1);
  // Neon sign on the middle building.
  roundBox(ctx, 232, 172, 132, 46, 10, '#241f38');
  ctx.strokeStyle = changed.has('sign') ? '#2ee6c8' : '#ff6ea9';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(232, 172, 132, 46, 10);
  ctx.stroke();
  ctx.fillStyle = changed.has('sign') ? '#2ee6c8' : '#ff6ea9';
  ctx.font = '700 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(changed.has('sign') ? 'CAFE' : 'CAFÉ', 298, 196);
  // Clock tower on the left roof.
  box(ctx, 84, 150, 44, 66, '#6e5474');
  poly(ctx, [[78, 150], [134, 150], [106, 118]], '#3a3560');
  disc(ctx, 106, 178, 19, '#f2ead8');
  ctx.strokeStyle = '#2c2440';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(106, 178, 19, 0, Math.PI * 2);
  ctx.stroke();
  const hourAngle = changed.has('clock') ? Math.PI * 1.5 : Math.PI * 0.5; // 9 vs 6
  const minuteAngle = changed.has('clock') ? Math.PI * 0.5 : 0; // :15 vs :00... drawn from 12 o'clock
  stroke(ctx, [[106, 178], [106 + Math.sin(hourAngle) * 10, 178 - Math.cos(hourAngle) * 10]], '#2c2440', 3.6);
  stroke(ctx, [[106, 178], [106 + Math.sin(minuteAngle) * 15, 178 - Math.cos(minuteAngle) * 15]], '#2c2440', 2.6);
  disc(ctx, 106, 178, 2.6, '#2c2440');
  // Antenna and dish on the middle roof.
  stroke(ctx, [[352, 152], [352, 84]], '#2c2440', 4);
  stroke(ctx, [[330, 104], [374, 104]], '#2c2440', 3);
  stroke(ctx, [[336, 122], [368, 122]], '#2c2440', 3);
  disc(ctx, 352, 80, 4, '#ff5d5d');
  if (!changed.has('dish')) {
    ctx.fillStyle = '#c9cede';
    ctx.beginPath();
    ctx.ellipse(316, 128, 21, 15, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9aa2b8';
    ctx.beginPath();
    ctx.ellipse(316, 128, 14, 9.5, -0.7, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx, [[316, 128], [302, 110]], '#2c2440', 3);
    disc(ctx, 302, 110, 3.4, '#2c2440');
    stroke(ctx, [[322, 140], [326, 152]], '#2c2440', 4);
  }
  // Water tower on the right roof.
  const wx = 478;
  stroke(ctx, [[wx - 26, 244], [wx - 18, 204]], '#3a2c20', 6);
  stroke(ctx, [[wx + 26, 244], [wx + 18, 204]], '#3a2c20', 6);
  stroke(ctx, [[wx - 24, 228], [wx + 24, 228]], '#3a2c20', 4);
  roundBox(ctx, wx - 34, 158, 68, 50, 8, '#8a5a34');
  box(ctx, wx - 34, 176, 68, 5, '#6e4525');
  box(ctx, wx - 34, 194, 68, 5, '#6e4525');
  poly(ctx, [[wx - 40, 160], [wx + 40, 160], [wx, 126]], changed.has('tower-roof') ? '#2a9d8f' : '#c8433c');
  // Pigeons on the right ledge.
  const pigeon = (x, y, flip) => {
    ellipse(ctx, x, y, 11, 8, '#8a93a8');
    disc(ctx, x + flip * 10, y - 7, 5.5, '#6e7890');
    poly(ctx, [[x - flip * 10, y - 2], [x - flip * 22, y - 8], [x - flip * 20, y + 3]], '#6e7890');
    disc(ctx, x + flip * 11.5, y - 8.5, 1.4, '#1c1c2c');
    stroke(ctx, [[x - 3, y + 8], [x - 3, y + 13]], '#c96a4a', 2);
    stroke(ctx, [[x + 4, y + 8], [x + 4, y + 13]], '#c96a4a', 2);
  };
  pigeon(512, 230, 1);
  pigeon(540, 232, -1);
  if (!changed.has('pigeons')) pigeon(526, 224, 1);
  pigeon(556, 234, -1);
  // Clothesline between middle and right buildings.
  ctx.strokeStyle = 'rgba(240,240,230,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(388, 252);
  ctx.quadraticCurveTo(402, 266, 416, 256);
  ctx.stroke();
  const shirt = (x, y, colour) => {
    poly(ctx, [[x - 11, y], [x - 4, y - 5], [x + 4, y - 5], [x + 11, y], [x + 8, y + 6], [x + 8, y + 24], [x - 8, y + 24], [x - 8, y + 6]], colour);
  };
  shirt(394, 262, '#f2f2f2');
  shirt(408, 266, changed.has('shirt') ? '#f7b731' : '#e85d8a');
  // Billboard on the right building front.
  roundBox(ctx, 434, 268, 100, 58, 6, '#241f38');
  ctx.strokeStyle = '#565f8f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(434, 268, 100, 58, 6);
  ctx.stroke();
  if (!changed.has('billboard')) {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 20 : 8.5;
      const px = 484 + Math.cos(a) * r;
      const py = 297 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    disc(ctx, 484, 297, 16, '#e8e4f2');
    disc(ctx, 494, 290, 13, '#241f38');
  }
  ctx.fillStyle = '#a7abc0';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NIGHT CITY', 484, 320);
  // Shopfront with striped awning, bottom-left.
  box(ctx, 30, 398, 150, 72, '#3a2c3e');
  box(ctx, 42, 412, 84, 46, '#ffd98a');
  stroke(ctx, [[84, 412], [84, 458]], '#3a2c3e', 4);
  roundBox(ctx, 136, 410, 34, 60, 4, '#2c2440');
  disc(ctx, 162, 442, 3, '#ffd94d');
  const awningA = changed.has('awning') ? '#2a9d8f' : '#c8433c';
  for (let i = 0; i < 8; i += 1) {
    poly(ctx, [[26 + i * 20, 398], [46 + i * 20, 398], [50 + i * 20, 420], [30 + i * 20, 420]], i % 2 === 0 ? awningA : '#f4ecd8');
  }
  // Street strip.
  box(ctx, 0, 462, PICTURE_W, 8, '#241f38');
}

// ---- level 5: Desert Oasis --------------------------------------------------

function paintDesert(ctx, changed) {
  const rng = createRandom(505);
  box(ctx, 0, 0, PICTURE_W, 300, gradient(ctx, 0, 300, [[0, '#7a5a8e'], [0.55, '#e88a5a'], [1, '#f7d08a']]));
  // Sun with rays.
  if (!changed.has('rays')) {
    ctx.strokeStyle = 'rgba(255, 220, 140, 0.85)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 + 0.25;
      ctx.beginPath();
      ctx.moveTo(290 + Math.cos(a) * 52, 118 + Math.sin(a) * 52);
      ctx.lineTo(290 + Math.cos(a) * 74, 118 + Math.sin(a) * 74);
      ctx.stroke();
    }
  }
  disc(ctx, 290, 118, 44, 'rgba(255, 220, 150, 0.4)');
  disc(ctx, 290, 118, 36, '#ffdf9e');
  disc(ctx, 290, 118, 29, '#ffeec2');
  cloud(ctx, 108, 76, 0.8, 'rgba(255, 230, 210, 0.75)');
  cloud(ctx, 478, 60, 0.66, 'rgba(255, 230, 210, 0.7)');
  gull(ctx, 402, 128, 0.85, '#5a3a4a');
  gull(ctx, 446, 104, 0.7, '#5a3a4a');
  // Dune layers.
  const dune = (baseY, amp, colour, phase) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, PICTURE_H);
    ctx.lineTo(0, baseY);
    for (let x = 0; x <= PICTURE_W; x += 20) {
      ctx.lineTo(x, baseY + Math.sin(x / 130 + phase) * amp);
    }
    ctx.lineTo(PICTURE_W, PICTURE_H);
    ctx.closePath();
    ctx.fill();
  };
  dune(286, 16, '#e0a05e', 1.2);
  dune(330, 20, '#eda964', 3.4);
  dune(392, 15, '#f2bc74', 5.1);
  // Sand speckles.
  for (let i = 0; i < 90; i += 1) {
    disc(ctx, rng.next() * PICTURE_W, 320 + rng.next() * 146, rng.range(0.9, 2), `rgba(180, 120, 60, ${rng.range(0.25, 0.55)})`);
  }
  // Oasis pond.
  ellipse(ctx, 298, 414, 158, 44, '#c98d4e');
  ellipse(ctx, 298, 410, 148, 40, gradient(ctx, 372, 450, [[0, '#4fc3c8'], [1, '#2a7d9e']]));
  for (let i = 0; i < 16; i += 1) {
    const x = 190 + rng.next() * 216;
    const y = 392 + rng.next() * 36;
    box(ctx, x, y, rng.range(12, 36), 2.4, `rgba(255,255,255,${rng.range(0.25, 0.6)})`);
  }
  const lily = (x, y) => {
    ellipse(ctx, x, y, 17, 8, '#3f9e4d');
    poly(ctx, [[x, y], [x + 17, y - 3], [x + 15, y + 5]], '#2a7d9e');
    disc(ctx, x - 4, y - 4, 4.5, '#ff9ec4');
  };
  lily(238, 404);
  if (!changed.has('lily')) {
    lily(322, 420);
    lily(368, 400);
  }
  // Palm trees.
  const palm = (x, baseY, height, lean, fronds) => {
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + lean * 0.4, baseY - height * 0.6, x + lean, baseY - height);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90, 58, 32, 0.6)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 4; i += 1) {
      const t = i / 5;
      const px = x + lean * t * t;
      const py = baseY - height * t;
      ctx.beginPath();
      ctx.moveTo(px - 6, py);
      ctx.lineTo(px + 6, py - 3);
      ctx.stroke();
    }
    const topX = x + lean;
    const topY = baseY - height;
    for (let i = 0; i < fronds; i += 1) {
      const a = Math.PI * (0.08 + (i / Math.max(1, fronds - 1)) * 0.84);
      const len = 74 + (i % 3) * 12;
      const ex = topX + Math.cos(a) * len * (i % 2 === 0 ? 1 : 0.92);
      const ey = topY - Math.sin(a) * len * 0.55 + 26;
      ctx.strokeStyle = '#3f9e4d';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(topX + Math.cos(a) * len * 0.6, topY - Math.sin(a) * len * 0.72, ex, ey);
      ctx.stroke();
    }
    disc(ctx, topX - 8, topY + 8, 7, '#6e4a1f');
    disc(ctx, topX + 7, topY + 10, 6.4, '#7a5526');
    return { topX, topY };
  };
  palm(118, 408, 196, 26, changed.has('fronds') ? 5 : 8);
  const rightPalm = palm(462, 398, 178, -22, 7);
  palm(528, 420, 128, -14, 6);
  // Bird perched on the right palm (absent in the copy).
  if (!changed.has('bird')) {
    const bx = rightPalm.topX + 30;
    const by = rightPalm.topY + 6;
    ellipse(ctx, bx, by, 13, 9, '#e85d8a', -0.4);
    disc(ctx, bx + 11, by - 8, 6.5, '#f27ba4');
    poly(ctx, [[bx + 16, by - 9], [bx + 26, by - 6], [bx + 16, by - 3]], '#f7b731');
    poly(ctx, [[bx - 12, by + 2], [bx - 28, by + 12], [bx - 8, by + 9]], '#c94a76');
    disc(ctx, bx + 12.5, by - 9.5, 1.6, '#2c1c10');
  }
  // Camel, left-centre.
  const camX = 208;
  const camY = 352;
  ellipse(ctx, camX, camY + 58, 56, 8, 'rgba(180, 120, 60, 0.5)');
  for (const lx of [camX - 34, camX - 20, camX + 26, camX + 40]) {
    stroke(ctx, [[lx, camY + 22], [lx - 2, camY + 56]], '#b07a42', 8);
  }
  ellipse(ctx, camX, camY + 6, 52, 27, '#c98d4e'); // body
  ellipse(ctx, camX - 6, camY - 22, 24, 19, '#c98d4e'); // hump
  poly(ctx, [[camX + 38, camY - 8], [camX + 62, camY - 46], [camX + 76, camY - 40], [camX + 52, camY + 8]], '#c98d4e'); // neck
  ellipse(ctx, camX + 78, camY - 46, 16, 10, '#d29c58', -0.35); // head
  disc(ctx, camX + 76, camY - 50, 2.6, '#2c1c10');
  poly(ctx, [[camX + 62, camY - 54], [camX + 66, camY - 66], [camX + 72, camY - 54]], '#b07a42'); // ear
  ctx.strokeStyle = '#b07a42';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(camX - 50, camY - 4);
  ctx.quadraticCurveTo(camX - 62, camY + 18, camX - 56, camY + 38);
  ctx.stroke();
  // Saddle blanket over the hump.
  const blanket = changed.has('saddle') ? '#2a9d8f' : '#c8433c';
  roundBox(ctx, camX - 34, camY - 34, 56, 34, 7, blanket);
  box(ctx, camX - 34, camY - 14, 56, 6, '#ffd94d');
  for (let i = 0; i < 4; i += 1) disc(ctx, camX - 22 + i * 14, camY - 24, 3.4, '#ffd94d');
  // Tent, right.
  const tentX = 486;
  poly(ctx, [[tentX - 62, 436], [tentX + 62, 436], [tentX, 348]], '#e8dcc0');
  poly(ctx, [[tentX - 62, 436], [tentX, 348], [tentX, 436]], '#dcc9a4');
  const tentStripe = changed.has('tent') ? '#2a7d8f' : '#b5542f';
  poly(ctx, [[tentX - 40, 404], [tentX + 40, 404], [tentX + 30, 388], [tentX - 30, 388]], tentStripe);
  poly(ctx, [[tentX - 16, 436], [tentX + 16, 436], [tentX, 392]], '#4a3421'); // doorway
  stroke(ctx, [[tentX, 348], [tentX, 330]], '#6e4a2a', 4);
  poly(ctx, [[tentX, 330], [tentX + 24, 336], [tentX, 344]], '#c8433c');
  // Clay jars beside the tent.
  const jar = (x, y, s) => {
    ellipse(ctx, x, y, 11 * s, 14 * s, '#b5651d');
    box(ctx, x - 5 * s, y - 19 * s, 10 * s, 8 * s, '#9a5518');
    box(ctx, x - 11 * s, y - 4 * s, 22 * s, 4 * s, '#8a4a14');
  };
  jar(398, 442, 1);
  jar(424, 448, 0.8);
  if (!changed.has('jars')) jar(374, 448, 0.85);
  // Cactus with a flower, left foreground.
  const cactus = (x, baseY, h) => {
    roundBox(ctx, x - 13, baseY - h, 26, h, 12, '#3f8f5a');
    roundBox(ctx, x - 34, baseY - h * 0.62, 16, 34, 8, '#3f8f5a');
    box(ctx, x - 34, baseY - h * 0.62 + 26, 24, 13, '#3f8f5a');
    roundBox(ctx, x + 19, baseY - h * 0.78, 15, 30, 7, '#357a4c');
    box(ctx, x + 8, baseY - h * 0.78 + 22, 22, 12, '#357a4c');
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i += 1) {
      const y = baseY - 12 - i * (h / 8);
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x - 9, y - 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 6, y - 6);
      ctx.lineTo(x + 9, y - 10);
      ctx.stroke();
    }
  };
  cactus(56, 452, 104);
  if (!changed.has('cactus-flower')) {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, 56 + Math.cos(a) * 9, 344 + Math.sin(a) * 9, 7.5, 5, '#ff8fb8', a);
    }
    disc(ctx, 56, 344, 5.5, '#ffd94d');
  }
  cactus(548, 458, 64);
  // Footprint trail wandering toward the pond.
  if (!changed.has('footprints')) {
    for (let i = 0; i < 7; i += 1) {
      const x = 128 + i * 26;
      const y = 458 - i * 4 + (i % 2 ? 7 : -7);
      ellipse(ctx, x, y, 8, 4.6, 'rgba(170, 112, 54, 0.75)', 0.5);
    }
  }
}

// ---- the five levels ----------------------------------------------------------

export const LEVELS = [
  {
    name: 'Harbor at Dusk',
    subtitle: 'The lighthouse keeper swears the copy is faithful. It is not.',
    paint: paintHarbor,
    differences: [
      { id: 'sun', x: 150, y: 250, r: 50, label: 'the sun sits higher and paler' },
      { id: 'gull', x: 330, y: 112, r: 36, label: 'a gull has flown off' },
      { id: 'sail-stripe', x: 278, y: 333, r: 38, label: 'the mainsail lost its red stripe' },
      { id: 'flag', x: 383, y: 347, r: 34, label: 'the little flag changed colour' },
      { id: 'lamp', x: 486, y: 160, r: 42, label: 'the lighthouse lamp went dark' },
      { id: 'crate', x: 62, y: 380, r: 38, label: 'a crate vanished from the dock' },
      { id: 'buoy', x: 416, y: 436, r: 32, label: 'the buoy turned green' },
    ],
  },
  {
    name: 'Cottage Garden',
    subtitle: 'A summer cottage, copied by a forger with a sweet tooth for detail.',
    paint: paintCottage,
    differences: [
      { id: 'cloud', x: 392, y: 48, r: 40, label: 'a small cloud drifted away' },
      { id: 'smoke', x: 300, y: 88, r: 42, label: 'the chimney smoke thinned out' },
      { id: 'window', x: 170, y: 266, r: 40, label: 'the lit window went dark' },
      { id: 'door', x: 227, y: 300, r: 42, label: 'the door was repainted red' },
      { id: 'apples', x: 516, y: 185, r: 48, label: 'three apples were picked' },
      { id: 'picket', x: 350, y: 382, r: 34, label: 'a fence picket is missing' },
      { id: 'flowers', x: 482, y: 444, r: 48, label: 'the tulips turned yellow' },
      { id: 'cat', x: 292, y: 414, r: 40, label: 'the cat left the path' },
    ],
  },
  {
    name: 'Mountain Cabin',
    subtitle: 'A winter night, twice painted. The forger shivered and slipped.',
    paint: paintCabin,
    differences: [
      { id: 'shooting-star', x: 130, y: 84, r: 44, label: 'the shooting star fizzled out' },
      { id: 'moon', x: 492, y: 74, r: 40, label: 'the moon waned to a crescent' },
      { id: 'pine', x: 66, y: 310, r: 46, label: 'a tall pine was felled' },
      { id: 'smoke', x: 344, y: 212, r: 40, label: 'the cabin smoke thinned out' },
      { id: 'curtain', x: 243, y: 339, r: 38, label: 'the curtains were drawn shut' },
      { id: 'scarf', x: 118, y: 378, r: 34, label: "the snowman's scarf changed colour" },
      { id: 'lake-crack', x: 280, y: 432, r: 46, label: 'the ice crack healed over' },
      { id: 'antlers', x: 522, y: 336, r: 42, label: 'the deer lost its antlers' },
    ],
  },
  {
    name: 'City Rooftops',
    subtitle: 'Neon, pigeons and one very confident copyist.',
    paint: paintCity,
    differences: [
      { id: 'dish', x: 316, y: 128, r: 38, label: 'the satellite dish was taken down' },
      { id: 'clock', x: 106, y: 178, r: 36, label: 'the clock tells a different time' },
      { id: 'tower-roof', x: 478, y: 152, r: 42, label: 'the water tower roof changed colour' },
      { id: 'sign', x: 298, y: 195, r: 46, label: 'the neon sign lost its accent' },
      { id: 'pigeons', x: 528, y: 232, r: 40, label: 'a pigeon flew the ledge' },
      { id: 'shirt', x: 408, y: 278, r: 34, label: 'a shirt on the line changed colour' },
      { id: 'windows', x: 106, y: 322, r: 46, label: 'a block of windows went dark' },
      { id: 'billboard', x: 484, y: 297, r: 44, label: 'the billboard star became a moon' },
      { id: 'awning', x: 106, y: 410, r: 46, label: 'the shop awning changed stripes' },
    ],
  },
  {
    name: 'Desert Oasis',
    subtitle: 'The last painting. The forger was thirsty and careless.',
    paint: paintDesert,
    differences: [
      { id: 'rays', x: 290, y: 118, r: 54, label: 'the sun lost its rays' },
      { id: 'fronds', x: 144, y: 200, r: 50, label: 'the tall palm lost fronds' },
      { id: 'bird', x: 470, y: 226, r: 36, label: 'the bird left the palm' },
      { id: 'saddle', x: 202, y: 326, r: 40, label: "the camel's blanket changed colour" },
      { id: 'cactus-flower', x: 56, y: 344, r: 34, label: 'the cactus flower was picked' },
      { id: 'tent', x: 486, y: 396, r: 44, label: 'the tent stripe changed colour' },
      { id: 'lily', x: 320, y: 410, r: 48, label: 'two lily pads sank' },
      { id: 'jars', x: 398, y: 440, r: 34, label: 'a clay jar went missing' },
      { id: 'footprints', x: 196, y: 446, r: 42, label: 'the footprints were brushed away' },
    ],
  },
];
