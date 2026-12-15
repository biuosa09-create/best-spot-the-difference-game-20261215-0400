// Everything the player sees, drawn on one canvas in a fixed 1280x720
// logical space that is letterboxed into the window. The two pictures are
// the same painter run twice — original on the left, the forger's copy on
// the right — with a marker ring on both pictures for every difference
// found, a gold pulse where a hint points, and a big counter in the header
// of how many differences remain.

import { BUTTONS, FIELD, FONT, FONT_UI, LEVEL_SECONDS, PALETTE, PICTURES } from './config.js';
import { LEVELS } from './scenes.js';
import {
  SCREEN_LEVEL_DONE,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TIME_UP,
  SCREEN_TITLE,
  SCREEN_WIN,
} from './world.js';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    return {
      scale,
      offsetX: (canvas.width - FIELD.width * scale) / 2,
      offsetY: (canvas.height - FIELD.height * scale) / 2,
    };
  }

  function text(str, x, y, { font = FONT_UI, size = 20, colour = PALETTE.text, align = 'left', weight = 400 } = {}) {
    ctx.fillStyle = colour;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawWall() {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const glow = ctx.createRadialGradient(640, 330, 120, 640, 330, 760);
    glow.addColorStop(0, 'rgba(90, 100, 160, 0.28)');
    glow.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Faint damask diamonds on the gallery wall.
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let y = 24; y < FIELD.height; y += 56) {
      for (let x = 24 + ((y / 56) % 2) * 28; x < FIELD.width; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, y - 9);
        ctx.lineTo(x + 9, y);
        ctx.lineTo(x, y + 9);
        ctx.lineTo(x - 9, y);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawHeader(state, level, remainingCount) {
    text('TWIN GALLERY', 40, 30, { font: FONT, size: 27, weight: 700, colour: PALETTE.gold });
    text(`Painting ${state.levelIndex + 1} of ${LEVELS.length} — ${level.name}`, 40, 58, { size: 17, colour: PALETTE.muted });
    // The counter: the one number the whole game turns on.
    const label = remainingCount === 1 ? 'difference left' : 'differences left';
    text(String(remainingCount), 640, 34, { font: FONT, size: 44, weight: 700, colour: PALETTE.text, align: 'center' });
    text(label, 640, 66, { size: 15, colour: PALETTE.muted, align: 'center' });
    // Found pips under the counter.
    const total = level.differences.length;
    const pipGap = 22;
    const startX = 640 - ((total - 1) * pipGap) / 2;
    for (let i = 0; i < total; i += 1) {
      ctx.fillStyle = i < state.found.size ? PALETTE.found : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(startX + i * pipGap, 86, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Score and clock, right.
    text(`Score ${state.score.toLocaleString('en-US')}`, 1240, 30, { size: 22, weight: 700, align: 'right' });
    const whole = Math.max(0, Math.ceil(state.timeLeft));
    const clock = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
    text(clock, 1240, 60, {
      size: 21,
      weight: 700,
      align: 'right',
      colour: state.timeLeft < 15 && state.screen === SCREEN_PLAY ? PALETTE.wrong : PALETTE.muted,
    });
    // Timer bar along the header's bottom edge.
    const fraction = Math.max(0, Math.min(1, state.timeLeft / LEVEL_SECONDS[state.levelIndex]));
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(40, 90, 1200, 4);
    ctx.fillStyle = state.timeLeft < 15 ? PALETTE.wrong : PALETTE.gold;
    ctx.fillRect(40, 90, 1200 * fraction, 4);
  }

  function drawPicture(state, level, index) {
    const p = PICTURES[index];
    // Frame: outer wood, gilt line, inner shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRectPath(ctx, p.x - 13, p.y - 9, p.width + 26, p.height + 26, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.frameDark;
    roundRectPath(ctx, p.x - 16, p.y - 16, p.width + 32, p.height + 32, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.frame;
    roundRectPath(ctx, p.x - 11, p.y - 11, p.width + 22, p.height + 22, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.frameInner;
    ctx.fillRect(p.x - 4, p.y - 4, p.width + 8, p.height + 8);
    // The painting itself, clipped to the picture box.
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.width, p.height);
    ctx.clip();
    ctx.translate(p.x, p.y);
    const changed = index === 0 ? new Set() : new Set(level.differences.map((d) => d.id));
    level.paint(ctx, changed);
    // A whisper of canvas texture over the paint.
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < p.height; y += 4) ctx.fillRect(0, y, p.width, 1);
    ctx.restore();
    // Brass plaque naming the side.
    const plaque = index === 0 ? 'THE ORIGINAL' : "THE FORGER'S COPY";
    ctx.fillStyle = '#3a2f1c';
    roundRectPath(ctx, p.x + p.width / 2 - 92, p.y + p.height + 2, 184, 22, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.frame;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, p.x + p.width / 2 - 92, p.y + p.height + 2, 184, 22, 5);
    ctx.stroke();
    text(plaque, p.x + p.width / 2, p.y + p.height + 13.5, { size: 13, weight: 700, colour: PALETTE.gold, align: 'center' });
  }

  function markerRing(x, y, r, colour, width) {
    ctx.strokeStyle = 'rgba(20,20,30,0.65)';
    ctx.lineWidth = width + 3.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawMarkers(state, level) {
    for (const d of level.differences) {
      if (!state.found.has(d.id)) continue;
      for (const p of PICTURES) {
        const x = p.x + d.x;
        const y = p.y + d.y;
        markerRing(x, y, Math.max(17, d.r * 0.72), PALETTE.found, 4);
        // A little check at the ring's top-right.
        const cx = x + Math.max(17, d.r * 0.72) * 0.72;
        const cy = y - Math.max(17, d.r * 0.72) * 0.72;
        ctx.fillStyle = PALETTE.found;
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#12351f';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 4.5, cy);
        ctx.lineTo(cx - 1.2, cy + 3.6);
        ctx.lineTo(cx + 5, cy - 3.8);
        ctx.stroke();
      }
    }
    // Burst ring on the freshest find.
    if (state.lastFound) {
      const t = state.lastFound.age / 0.9;
      for (const p of PICTURES) {
        ctx.strokeStyle = `rgba(61, 220, 132, ${0.75 * (1 - t)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x + state.lastFound.x, p.y + state.lastFound.y, 20 + t * 46, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Hint pulse: two expanding gold rings on both pictures.
    if (state.hintPulse) {
      const phase = (state.hintPulse.age % 0.75) / 0.75;
      for (const p of PICTURES) {
        const x = p.x + state.hintPulse.x;
        const y = p.y + state.hintPulse.y;
        markerRing(x, y, 30, PALETTE.hint, 4);
        ctx.strokeStyle = `rgba(255, 217, 77, ${0.8 * (1 - phase)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, 30 + phase * 34, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Wrong-click flash: a red X where the guess landed.
    if (state.wrongFlash) {
      const p = PICTURES[state.wrongFlash.picture];
      const x = p.x + state.wrongFlash.x;
      const y = p.y + state.wrongFlash.y;
      const alpha = 1 - state.wrongFlash.age / 0.55;
      ctx.strokeStyle = `rgba(255, 93, 93, ${alpha})`;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 15, y - 15);
      ctx.lineTo(x + 15, y + 15);
      ctx.moveTo(x + 15, y - 15);
      ctx.lineTo(x - 15, y + 15);
      ctx.stroke();
    }
    // Score popups rising from the spot.
    for (const popup of state.popups) {
      const rise = popup.age * 44;
      const alpha = Math.max(0, 1 - popup.age / 1.15);
      ctx.globalAlpha = alpha;
      for (const p of PICTURES) {
        text(popup.text, p.x + popup.x, p.y + popup.y - rise, {
          size: 25,
          weight: 800,
          colour: popup.colour,
          align: 'center',
        });
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawButton(box, label, { enabled = true, primary = false } = {}) {
    ctx.fillStyle = primary ? '#8a6a2b' : PALETTE.button;
    roundRectPath(ctx, box.x, box.y, box.width, box.height, 12);
    ctx.fill();
    ctx.strokeStyle = primary ? PALETTE.gold : PALETTE.buttonEdge;
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, box.x, box.y, box.width, box.height, 12);
    ctx.stroke();
    text(label, box.x + box.width / 2, box.y + box.height / 2 + 1, {
      size: 20,
      weight: 700,
      colour: enabled ? PALETTE.buttonText : 'rgba(242,234,216,0.4)',
      align: 'center',
    });
  }

  function drawFooter(state) {
    text(state.message, 640, 612, { size: 21, colour: PALETTE.text, align: 'center' });
    drawButton(BUTTONS.hint, `Hint  (H)  ·  ${state.hintsLeft} left`, { enabled: state.hintsLeft > 0 && state.screen === SCREEN_PLAY });
    drawButton(BUTTONS.restart, BUTTONS.restart.label, { enabled: state.screen !== SCREEN_TITLE && state.screen !== SCREEN_WIN });
    text('Click a difference on either picture · Arrow keys + Enter work too · P pauses', 640, 662, {
      size: 15,
      colour: PALETTE.muted,
      align: 'center',
    });
    // Level progress dots.
    const gap = 26;
    const startX = 640 - ((LEVELS.length - 1) * gap) / 2;
    for (let i = 0; i < LEVELS.length; i += 1) {
      ctx.fillStyle = i < state.levelIndex ? PALETTE.found : i === state.levelIndex ? PALETTE.gold : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(startX + i * gap, 692, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCrosshair(state) {
    if (!state.crosshair.visible || state.screen !== SCREEN_PLAY) return;
    const { x, y } = state.crosshair;
    ctx.strokeStyle = 'rgba(20,20,30,0.7)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y);
    ctx.lineTo(x - 10, y);
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x, y - 10);
    ctx.moveTo(x, y + 10);
    ctx.lineTo(x, y + 26);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(10, 12, 22, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.panel;
    roundRectPath(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, x, y, w, h, 18);
    ctx.stroke();
  }

  function drawOverlay(state, level, best) {
    if (state.screen === SCREEN_TITLE) {
      panel(290, 118, 700, 484);
      text('TWIN GALLERY', 640, 182, { font: FONT, size: 58, weight: 700, colour: PALETTE.gold, align: 'center' });
      text('Spot the forger’s hand', 640, 228, { font: FONT, size: 25, colour: PALETTE.text, align: 'center' });
      const lines = [
        'Five paintings hang in pairs: the original, and a copy',
        'with a handful of quiet changes worked in.',
        '',
        'Click a difference on either picture to mark it on both.',
        'Find them all before the clock runs out.',
        'Wrong guesses cost points and seconds; hints cost points.',
        'Finish early to bank a time bonus.',
      ];
      lines.forEach((line, i) => {
        text(line, 640, 286 + i * 30, { size: 20, colour: PALETTE.muted, align: 'center' });
      });
      if (best > 0) text(`Best score: ${best.toLocaleString('en-US')}`, 640, 492, { size: 18, colour: PALETTE.gold, align: 'center' });
      drawButton(BUTTONS.start, BUTTONS.start.label, { primary: true });
    } else if (state.screen === SCREEN_PAUSED) {
      panel(440, 250, 400, 210);
      text('Paused', 640, 312, { font: FONT, size: 42, weight: 700, colour: PALETTE.gold, align: 'center' });
      text('The paintings wait. Press P to continue.', 640, 362, { size: 18, colour: PALETTE.muted, align: 'center' });
      text(`${level.name} — ${level.differences.length - state.found.size} differences left`, 640, 398, {
        size: 17,
        colour: PALETTE.text,
        align: 'center',
      });
    } else if (state.screen === SCREEN_LEVEL_DONE) {
      panel(340, 196, 600, 368);
      text('Painting restored!', 640, 262, { font: FONT, size: 42, weight: 700, colour: PALETTE.gold, align: 'center' });
      text(level.name, 640, 308, { font: FONT, size: 24, colour: PALETTE.text, align: 'center' });
      text(`Every difference found. Level score ${state.levelScore.toLocaleString('en-US')}.`, 640, 352, {
        size: 19,
        colour: PALETTE.muted,
        align: 'center',
      });
      text(`Total score ${state.score.toLocaleString('en-US')}`, 640, 392, { size: 22, weight: 700, align: 'center' });
      text(`Next: ${LEVELS[state.levelIndex + 1].name}`, 640, 430, { size: 18, colour: PALETTE.muted, align: 'center' });
      drawButton(BUTTONS.next, BUTTONS.next.label, { primary: true });
    } else if (state.screen === SCREEN_TIME_UP) {
      panel(340, 196, 600, 368);
      text('Time up', 640, 262, { font: FONT, size: 46, weight: 700, colour: PALETTE.wrong, align: 'center' });
      const left = level.differences.length - state.found.size;
      text(
        left === 1 ? 'One difference stayed hidden.' : `${left} differences stayed hidden.`,
        640,
        318,
        { size: 20, colour: PALETTE.text, align: 'center' },
      );
      text('The forger keeps this painting — for now.', 640, 354, { size: 18, colour: PALETTE.muted, align: 'center' });
      text(`Score ${state.score.toLocaleString('en-US')}`, 640, 402, { size: 22, weight: 700, align: 'center' });
      drawButton(BUTTONS.again, 'Try this painting again  (Enter)', { primary: true });
    } else if (state.screen === SCREEN_WIN) {
      panel(320, 168, 640, 424);
      text('The gallery is true again', 640, 238, { font: FONT, size: 42, weight: 700, colour: PALETTE.gold, align: 'center' });
      text('All five forgeries exposed, every difference found.', 640, 288, { size: 20, colour: PALETTE.text, align: 'center' });
      text(`Final score ${state.score.toLocaleString('en-US')}`, 640, 348, { size: 34, weight: 800, align: 'center' });
      text(
        state.score >= best ? 'A new best for the gallery!' : `Best score ${best.toLocaleString('en-US')}`,
        640,
        396,
        { size: 19, colour: PALETTE.gold, align: 'center' },
      );
      text('Thank you for restoring the Twin Gallery.', 640, 442, { size: 18, colour: PALETTE.muted, align: 'center' });
      drawButton(BUTTONS.again, BUTTONS.again.label, { primary: true });
    }
  }

  function draw(state, level, remainingCount, best) {
    const { scale, offsetX, offsetY } = fitCanvas();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    drawWall();
    drawHeader(state, level, remainingCount);
    drawPicture(state, level, 0);
    drawPicture(state, level, 1);
    drawMarkers(state, level);
    drawFooter(state);
    drawCrosshair(state);
    drawOverlay(state, level, best);
  }

  return { draw };
}
