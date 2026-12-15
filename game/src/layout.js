// layout.js — one job: every fixed rectangle on the 1024x640 board.
// The cover is fitted inside 768x480 by the judge, so panels own the frame
// and every counter that matters is drawn at headline size.

export const BOARD = { w: 1024, h: 640 };
export const TOP_BAR = { x: 0, y: 0, w: 1024, h: 54 };
export const HEADLINE = { x: 0, y: 54, w: 1024, h: 30 };
export const PANEL_LEFT = { x: 8, y: 88, w: 498, h: 442 };
export const PANEL_RIGHT = { x: 518, y: 88, w: 498, h: 442 };
export const CHIP_ROW = { x: 8, y: 536, w: 1008, h: 60 };
export const FOOTER = { x: 0, y: 600, w: 1024, h: 40 };

// Six priced options, drawn as TWO merged bars (stake | hints+codex) so
// the eye reads two decisions, not six boxes. Rects stay separate so
// every segment is still its own click target, numbered 1-6.
export const CHIPS = [
  { id: 'stake1', n: 1, x: 8, y: 536, w: 168, h: 60 },
  { id: 'stake2', n: 2, x: 176, y: 536, w: 168, h: 60 },
  { id: 'stake3', n: 3, x: 344, y: 536, w: 168, h: 60 },
  { id: 'hintq', n: 4, x: 518, y: 536, w: 166, h: 60 },
  { id: 'hinte', n: 5, x: 684, y: 536, w: 166, h: 60 },
  { id: 'codex', n: 6, x: 850, y: 536, w: 166, h: 60 },
];

export function panelForEra(era) {
  return era === 'past' ? PANEL_LEFT : PANEL_RIGHT;
}

// Scene slots are stored in percent of a panel; this maps them to pixels.
export function slotPoint(rect, nx, ny) {
  return { x: rect.x + (nx / 100) * rect.w, y: rect.y + (ny / 100) * rect.h };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function chipAt(px, py) {
  return CHIPS.find((c) => pointInRect(px, py, c)) || null;
}

// Which panel (if any) a board point falls in, with percent coordinates.
export function panelHit(px, py) {
  for (const [era, rect] of [['past', PANEL_LEFT], ['future', PANEL_RIGHT]]) {
    if (pointInRect(px, py, rect)) {
      return {
        era,
        rect,
        nx: ((px - rect.x) / rect.w) * 100,
        ny: ((py - rect.y) / rect.h) * 100,
      };
    }
  }
  return null;
}
