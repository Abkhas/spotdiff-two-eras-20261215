// main.js — one job: glue. Owns the canvas, the clock and the verbs
// that input calls; every rule lives in rules-accusations.js, every
// pixel in street-scene.js / hud-chips-overlays.js.

import { BOARD, PANEL_LEFT, PANEL_RIGHT } from './layout.js';
import {
  accuse, buyHint, createCampaign, nextStreet, restartCampaign,
  setStake, startStreet, tickStreetClock,
} from './rules-accusations.js';
import { drawPanel } from './street-scene.js';
import { drawHud } from './hud-chips-overlays.js';
import { attachInput } from './input-keys-mouse.js';
import { playEvent, startAmbience } from './sound-webaudio.js';
import { applyDemoState } from './demo-states.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const game = createCampaign();
startStreet(game, 0);
game.screen = 'title';
game.message = 'TWO ERAS, ONE STREET — 7 PLANTS vs 9 ACCUSATIONS. STAKE 3x OR HE WALKS';

const shot = new URLSearchParams(location.hash.slice(1)).get('shot');
if (shot) applyDemoState(game, shot);
if (location.hash === '#play') { startStreet(game, 0); }

function fitCanvas() {
  const scale = Math.min(innerWidth / BOARD.w, innerHeight / BOARD.h);
  canvas.style.width = `${BOARD.w * scale}px`;
  canvas.style.height = `${BOARD.h * scale}px`;
  canvas.style.left = `${(innerWidth - BOARD.w * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - BOARD.h * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();

let lastStatus = '';
function announce() {
  if (game.message !== lastStatus) {
    lastStatus = game.message;
    status.textContent = game.message;
  }
}

const verbs = {
  anyGesture() { startAmbience(); },
  startCampaign() {
    restartCampaign(game);
    playEvent('stake');
  },
  advance() {
    if (game.screen === 'campaign-end') restartCampaign(game);
    else nextStreet(game);
    playEvent('stake');
  },
  restart() { restartCampaign(game); },
  togglePause() {
    if (game.screen !== 'play') return;
    game.overlay = game.overlay === 'pause' ? null : 'pause';
  },
  closeOverlay() { game.overlay = null; },
  openMap() { if (game.screen === 'play') game.overlay = 'map'; },
  chip(id) {
    if (id.startsWith('stake')) {
      if (setStake(game, Number(id.slice(5)))) playEvent('stake', game.stake);
    } else if (id === 'hintq') {
      playEvent(buyHint(game, 'quadrant') === 'hint' ? 'hint' : 'miss');
    } else if (id === 'hinte') {
      playEvent(buyHint(game, 'exact') === 'hint' ? 'hint' : 'miss');
    } else if (id === 'codex') {
      game.overlay = game.overlay === 'codex' ? null : 'codex';
    }
  },
  accuse(era, nx, ny) {
    playEvent(accuse(game, era, nx, ny, performance.now() / 1000));
  },
  swapCursorPanel() {
    game.cursor.visible = true;
    game.cursor.era = game.cursor.era === 'past' ? 'future' : 'past';
  },
  moveCursor(key) {
    const step = 4;
    game.cursor.visible = true;
    if (key === 'arrowleft') game.cursor.nx = Math.max(2, game.cursor.nx - step);
    if (key === 'arrowright') game.cursor.nx = Math.min(98, game.cursor.nx + step);
    if (key === 'arrowup') game.cursor.ny = Math.max(2, game.cursor.ny - step);
    if (key === 'arrowdown') game.cursor.ny = Math.min(98, game.cursor.ny + step);
  },
  accuseCursor() {
    if (game.screen === 'play' && !game.overlay) {
      verbs.accuse(game.cursor.era, game.cursor.nx, game.cursor.ny);
    }
  },
};
attachInput(canvas, game, verbs);

let last = performance.now();
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  const event = tickStreetClock(game, dt, now);
  if (event) playEvent(event);
  ctx.fillStyle = '#17101f';
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  drawPanel(ctx, PANEL_LEFT, 'past', game, now);
  drawPanel(ctx, PANEL_RIGHT, 'future', game, now);
  drawHud(ctx, game, now);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
