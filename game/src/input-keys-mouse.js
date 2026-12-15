// input-keys-mouse.js — one job: mouse + keyboard into game verbs.
// Click either panel to accuse; chips are clickable; arrows move a
// crosshair and Enter calls it, so the hunt is fully keyboard-playable.

import { BOARD, chipAt, panelHit } from './layout.js';

export function boardPoint(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left) / r.width) * BOARD.w,
    y: ((event.clientY - r.top) / r.height) * BOARD.h,
  };
}

export function attachInput(canvas, game, verbs) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = boardPoint(canvas, event);
    verbs.anyGesture();
    if (game.screen === 'title') { verbs.startCampaign(); return; }
    if (game.screen === 'street-end' || game.screen === 'campaign-end') {
      verbs.advance(); return;
    }
    if (game.overlay) { verbs.closeOverlay(); return; }
    const chip = chipAt(p.x, p.y);
    if (chip) { verbs.chip(chip.id); return; }
    const hit = panelHit(p.x, p.y);
    if (hit) verbs.accuse(hit.era, hit.nx, hit.ny);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    verbs.anyGesture();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    if (game.screen === 'title' && (key === 'enter' || key === ' ')) {
      verbs.startCampaign(); return;
    }
    if ((game.screen === 'street-end' || game.screen === 'campaign-end')
      && (key === 'enter' || key === ' ')) { verbs.advance(); return; }
    if (key === 'p') { verbs.togglePause(); return; }
    if (key === 'escape') { verbs.closeOverlay(); return; }
    if (key === 'r') { verbs.restart(); return; }
    if (game.overlay) return;
    if (key === '1' || key === '2' || key === '3') verbs.chip(`stake${key}`);
    else if (key === 'q') verbs.chip('hintq');
    else if (key === 'e') verbs.chip('hinte');
    else if (key === 'c') verbs.chip('codex');
    else if (key === 'm') verbs.openMap();
    else if (key === 'tab') { event.preventDefault(); verbs.swapCursorPanel(); }
    else if (key.startsWith('arrow')) verbs.moveCursor(key);
    else if (key === 'enter' || key === ' ') verbs.accuseCursor();
  });
}
