// street-scene.js — one job: render one panel of the street.
// Both panels share identical building geometry, window grids, tram
// silhouette and lamp posts; only the century's skin changes. That is
// what makes the pair near-identical and every plant a fair find.

import { slotPoint } from './layout.js';
import { drawPlantObject, drawDecoyObject } from './era-objects.js';
import { mulberry32 } from './streets-data.js';

const INK = '#1d1226';
const BUILDING_W = [0.185, 0.205, 0.22, 0.195, 0.195];

function eraPalette(era, sky) {
  if (era === 'past') {
    return {
      skyTop: sky === 'night' ? '#3a2c33' : sky === 'dusk' ? '#c98a4b' : '#e8cf9e',
      skyBot: sky === 'night' ? '#6e4a3a' : sky === 'dusk' ? '#e8b878' : '#f6e8c4',
      buildings: ['#b98a5e', '#a87a52', '#c49a68', '#9c7050', '#b3855c'],
      roofs: '#5d4030',
      windows: sky === 'day' ? '#5d6e72' : '#ffd98a',
      road: '#8a7358', pavement: '#c2a87e',
      tram: '#7d4a32', tramTrim: '#e8d9ae',
      sign: '#4a3620', signText: '#f2d492',
      lamp: '#ffca6a', figure: '#3a2a20',
    };
  }
  return {
    skyTop: sky === 'night' ? '#0b1030' : sky === 'dusk' ? '#2a1a5e' : '#3a7bd5',
    skyBot: sky === 'night' ? '#2a1450' : sky === 'dusk' ? '#8f2a6e' : '#bfe8f8',
    buildings: sky === 'day'
      ? ['#4a4a72', '#555582', '#42426e', '#5c5488', '#4e4e78']
      : ['#2c2c4a', '#35355c', '#28284a', '#3a3260', '#2e2e52'],
    roofs: '#17172c',
    windows: sky === 'day' ? '#bfe8ff' : '#ffe98a',
    road: '#23233a', pavement: '#3a3a5c',
    tram: '#123a6e', tramTrim: '#37e6ff',
    sign: '#101018', signText: '#37e6ff',
    lamp: '#aef4ff', figure: '#0d0d1c',
  };
}

function drawSky(ctx, rect, era, street, pal, rng) {
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h * 0.76);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(1, pal.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Sun or moon, same place in both centuries.
  const sx = rect.x + rect.w * 0.86;
  const sy = rect.y + rect.h * 0.13;
  ctx.beginPath();
  ctx.arc(sx, sy, street.sky === 'day' ? 24 : 17, 0, Math.PI * 2);
  ctx.fillStyle = era === 'past' ? '#f6d98a' : street.sky === 'day' ? '#fff3a6' : '#e8f4ff';
  ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  if (street.sky === 'night') {
    ctx.fillStyle = era === 'past' ? 'rgba(255,240,200,0.85)' : 'rgba(190,240,255,0.95)';
    for (let i = 0; i < 46; i++) {
      const px = rect.x + rng() * rect.w;
      const py = rect.y + rng() * rect.h * 0.34;
      ctx.fillRect(px, py, 2.2, 2.2);
    }
  }
  // Clouds drift identically; only their colour belongs to the era.
  ctx.fillStyle = era === 'past' ? 'rgba(246,232,196,0.75)' : 'rgba(220,240,255,0.55)';
  for (const [cx, cy, s] of [[0.18, 0.1, 1], [0.52, 0.07, 0.75], [0.7, 0.2, 0.6]]) {
    const px = rect.x + rect.w * cx;
    const py = rect.y + rect.h * cy;
    for (const [dx, r] of [[-26, 15], [0, 20], [26, 14]]) {
      ctx.beginPath();
      ctx.ellipse(px + dx * s, py, r * s, r * 0.55 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Distant skyline + tram wires behind the street: depth both eras share.
function drawSkyline(ctx, rect, era, pal) {
  const base = rect.y + rect.h * 0.78;
  ctx.fillStyle = era === 'past' ? 'rgba(122,84,52,0.45)' : 'rgba(24,24,58,0.55)';
  const towers = [0.02, 0.14, 0.3, 0.47, 0.62, 0.78, 0.9];
  towers.forEach((f, i) => {
    const tw = rect.w * 0.09;
    const th = rect.h * (0.34 + ((i * 37) % 20) / 100);
    ctx.fillRect(rect.x + rect.w * f, base - th, tw, th);
    ctx.beginPath();
    ctx.moveTo(rect.x + rect.w * f, base - th);
    ctx.lineTo(rect.x + rect.w * f + tw / 2, base - th - 16);
    ctx.lineTo(rect.x + rect.w * f + tw, base - th);
    ctx.closePath(); ctx.fill();
  });
  // Overhead tram wires with droppers, identical catenary both centuries.
  ctx.strokeStyle = era === 'past' ? 'rgba(60,40,24,0.65)' : 'rgba(140,220,255,0.55)';
  ctx.lineWidth = 1.8;
  for (const f of [0.3, 0.345]) {
    ctx.beginPath();
    ctx.moveTo(rect.x, rect.y + rect.h * f);
    ctx.quadraticCurveTo(rect.x + rect.w / 2, rect.y + rect.h * (f + 0.035),
      rect.x + rect.w, rect.y + rect.h * f);
    ctx.stroke();
  }
  // Birds in 1926, the same specks as distant lights in 2026.
  ctx.strokeStyle = era === 'past' ? 'rgba(60,40,24,0.8)' : 'rgba(190,240,255,0.9)';
  ctx.lineWidth = 2;
  for (const [fx, fy] of [[0.3, 0.09], [0.37, 0.12], [0.64, 0.08]]) {
    const px = rect.x + rect.w * fx;
    const py = rect.y + rect.h * fy;
    ctx.beginPath();
    ctx.moveTo(px - 7, py); ctx.quadraticCurveTo(px - 2, py - 5, px, py);
    ctx.quadraticCurveTo(px + 2, py - 5, px + 7, py);
    ctx.stroke();
  }
}

function drawBuildings(ctx, rect, era, street, pal, rng) {
  const base = rect.y + rect.h * 0.78;
  let bx = rect.x;
  street.heights.forEach((hgt, i) => {
    const bw = rect.w * BUILDING_W[i];
    const bh = (hgt / 100) * rect.h * 0.72;
    const top = base - bh;
    ctx.fillStyle = pal.buildings[i];
    ctx.fillRect(bx, top, bw, bh);
    ctx.lineWidth = 2.6; ctx.strokeStyle = INK;
    ctx.strokeRect(bx, top, bw, bh);
    // Roof slab + chimney, same silhouette both eras.
    ctx.fillStyle = pal.roofs;
    ctx.fillRect(bx - 3, top - 9, bw + 6, 11);
    ctx.strokeRect(bx - 3, top - 9, bw + 6, 11);
    ctx.fillRect(bx + bw * 0.68, top - 26, 13, 18);
    ctx.strokeRect(bx + bw * 0.68, top - 26, 13, 18);
    // Window grid: identical positions; era decides the glass.
    const cols = 3;
    const rows = Math.max(2, Math.floor(bh / 52));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = bx + 12 + c * ((bw - 24) / cols);
        const wy = top + 16 + r * 46;
        if (wy + 30 > base - 52) continue;
        const lit = rng() > 0.38;
        ctx.fillStyle = lit ? pal.windows : (era === 'past' ? '#4a4238' : '#14142a');
        ctx.fillRect(wx, wy, 20, 30);
        ctx.lineWidth = 2; ctx.strokeStyle = INK;
        ctx.strokeRect(wx, wy, 20, 30);
        ctx.beginPath();
        ctx.moveTo(wx + 10, wy); ctx.lineTo(wx + 10, wy + 30);
        ctx.moveTo(wx, wy + 15); ctx.lineTo(wx + 20, wy + 15);
        ctx.lineWidth = 1.4; ctx.stroke();
      }
    }
    // Shop sign band + door + awning at street level.
    ctx.fillStyle = pal.sign;
    ctx.fillRect(bx + 4, base - 50, bw - 8, 24);
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK;
    ctx.strokeRect(bx + 4, base - 50, bw - 8, 24);
    const shopName = street.shops[i][era === 'past' ? 0 : 1];
    let shopSize = 13;
    ctx.font = `900 ${shopSize}px system-ui, sans-serif`;
    while (ctx.measureText(shopName).width > bw - 16 && shopSize > 8) {
      shopSize -= 1;
      ctx.font = `900 ${shopSize}px system-ui, sans-serif`;
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = era === 'future' && i % 2 ? '#ff8ac2' : pal.signText;
    ctx.fillText(shopName, bx + bw / 2, base - 37);
    ctx.fillStyle = era === 'past' ? '#4a3620' : '#0e2a4a';
    ctx.fillRect(bx + bw * 0.38, base - 24, 24, 24);
    ctx.strokeRect(bx + bw * 0.38, base - 24, 24, 24);
    ctx.fillStyle = era === 'past' ? '#7d8b5a' : (i % 2 ? '#ff2d95' : '#37e6ff');
    ctx.beginPath();
    ctx.moveTo(bx + 6, base - 26); ctx.lineTo(bx + bw - 6, base - 26);
    ctx.lineTo(bx + bw - 14, base - 14); ctx.lineTo(bx + 14, base - 14);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    bx += bw;
  });
}

function drawStreetLevel(ctx, rect, era, pal, rng) {
  const paveY = rect.y + rect.h * 0.78;
  ctx.fillStyle = pal.pavement;
  ctx.fillRect(rect.x, paveY, rect.w, rect.h * 0.07);
  ctx.fillStyle = pal.road;
  ctx.fillRect(rect.x, paveY + rect.h * 0.07, rect.w, rect.h * 0.15);
  ctx.strokeStyle = era === 'past' ? 'rgba(70,50,30,0.55)' : 'rgba(140,220,255,0.5)';
  ctx.lineWidth = 2;
  // Tram rails, same two lines in both centuries.
  for (const f of [0.9, 0.955]) {
    ctx.beginPath();
    ctx.moveTo(rect.x, rect.y + rect.h * f);
    ctx.lineTo(rect.x + rect.w, rect.y + rect.h * f);
    ctx.stroke();
  }
  // Cobble / asphalt speckle.
  ctx.fillStyle = era === 'past' ? 'rgba(90,66,40,0.5)' : 'rgba(120,160,220,0.35)';
  for (let i = 0; i < 60; i++) {
    ctx.fillRect(rect.x + rng() * rect.w, paveY + rect.h * 0.08 + rng() * rect.h * 0.13, 7, 2.4);
  }
  // Lamp posts at fixed spots; gas flame vs LED head.
  for (const f of [0.045, 0.955]) {
    const lx = rect.x + rect.w * f;
    const top = rect.y + rect.h * 0.52;
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx, paveY + 6); ctx.lineTo(lx, top); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, top - 8, 2, lx, top - 8, 34);
    glow.addColorStop(0, era === 'past' ? 'rgba(255,202,106,0.8)' : 'rgba(120,240,255,0.75)');
    glow.addColorStop(1, 'rgba(255,202,106,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, top - 8, 34, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(lx, top - 8, 9, 0, Math.PI * 2);
    ctx.fillStyle = pal.lamp; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  }
  // Pedestrian silhouettes, same walkers, era hats.
  for (const [f, s] of [[0.16, 1], [0.3, 0.85], [0.68, 0.92], [0.84, 1.05]]) {
    const px = rect.x + rect.w * f;
    const py = paveY + 4;
    ctx.fillStyle = pal.figure;
    ctx.beginPath(); ctx.arc(px, py - 34 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 6 * s, py - 28 * s, 12 * s, 24 * s);
    ctx.fillRect(px - 7 * s, py - 4 * s, 5 * s, 12 * s);
    ctx.fillRect(px + 2 * s, py - 4 * s, 5 * s, 12 * s);
    if (era === 'past') ctx.fillRect(px - 11 * s, py - 42 * s, 22 * s, 4 * s);
    else ctx.fillRect(px - 8 * s, py - 43 * s, 16 * s, 5 * s);
  }
}

function drawTram(ctx, rect, era, pal) {
  const w = rect.w * 0.42;
  const h = rect.h * 0.155;
  const x = rect.x + rect.w * 0.29;
  const y = rect.y + rect.h * 0.8;
  ctx.fillStyle = pal.tram;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = pal.tramTrim;
  ctx.fillRect(x, y + h * 0.62, w, 7);
  for (let i = 0; i < 5; i++) {
    const wx = x + 14 + i * ((w - 28) / 5);
    ctx.fillStyle = era === 'past' ? '#ffe2a0' : '#bff2ff';
    ctx.beginPath(); ctx.roundRect(wx, y + 10, 30, h * 0.42, 5); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  }
  ctx.font = '900 14px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = era === 'past' ? '#f2d492' : '#ffffff';
  ctx.fillText(era === 'past' ? 'TRAM No. 7' : 'TRAM 7 · ELECTRIC', x + w / 2, y + h * 0.82);
  // Pantograph to the wire, both centuries.
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.38, y - 22);
  ctx.lineTo(x + w * 0.62, y - 22); ctx.lineTo(x + w * 0.5, y);
  ctx.stroke();
  for (const f of [0.16, 0.84]) {
    ctx.beginPath(); ctx.arc(x + w * f, y + h + 4, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#191922'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  }
}

function drawFoundRing(ctx, x, y, order, t) {
  const r = 34 + Math.sin(t * 3 + order) * 1.6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 3.4; ctx.strokeStyle = '#0a7a3d'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#0a7a3d'; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(order), x + r * 0.72, y - r * 0.72 + 1);
}

function drawBurnedMark(ctx, x, y) {
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.lineWidth = 3; ctx.strokeStyle = '#c2261b'; ctx.stroke();
  ctx.strokeStyle = '#c2261b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
  ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
  ctx.stroke();
}

export function drawPanel(ctx, rect, era, game, t) {
  const street = game.layout.street;
  const pal = eraPalette(era, street.sky);
  const rng = mulberry32(street.seed + 77);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10); ctx.clip();
  drawSky(ctx, rect, era, street, pal, rng);
  drawSkyline(ctx, rect, era, pal);
  drawBuildings(ctx, rect, era, street, pal, rng);
  drawStreetLevel(ctx, rect, era, pal, rng);
  drawTram(ctx, rect, era, pal);
  // Decoys first (honest in both panels), then plants on their wrong side.
  for (const item of game.layout.items) {
    if (item.type !== 'decoy') continue;
    const p = slotPoint(rect, item.slot.nx, item.slot.ny);
    drawDecoyObject(ctx, item, era, p.x, p.y);
    if (item.burned) drawBurnedMark(ctx, p.x, p.y);
  }
  for (const item of game.layout.items) {
    if (item.type !== 'plant') continue;
    const p = slotPoint(rect, item.slot.nx, item.slot.ny);
    if (item.wrongEra === era) drawPlantObject(ctx, item, p.x, p.y, t);
    if (item.found) drawFoundRing(ctx, p.x, p.y, item.foundOrder, t);
  }
  // Hint overlays: quadrant wash or an exact pulsing ring.
  if (game.hint && game.hint.era === era) {
    if (game.hint.kind === 'quadrant') {
      const qx = rect.x + (game.hint.qx ? rect.w / 2 : 0);
      const qy = rect.y + (game.hint.qy ? rect.h / 2 : 0);
      ctx.fillStyle = 'rgba(255,210,62,0.2)';
      ctx.fillRect(qx, qy, rect.w / 2, rect.h / 2);
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffd23e';
      ctx.setLineDash([12, 8]); ctx.strokeRect(qx + 3, qy + 3, rect.w / 2 - 6, rect.h / 2 - 6);
      ctx.setLineDash([]);
    } else {
      const p = slotPoint(rect, game.hint.nx, game.hint.ny);
      ctx.beginPath(); ctx.arc(p.x, p.y, 40 + Math.sin(t * 5) * 4, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23e'; ctx.stroke();
    }
  }
  // Keyboard crosshair.
  if (game.cursor.visible && game.cursor.era === era && game.screen === 'play') {
    const p = slotPoint(rect, game.cursor.nx, game.cursor.ny);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x - 22, p.y); ctx.lineTo(p.x - 8, p.y);
    ctx.moveTo(p.x + 8, p.y); ctx.lineTo(p.x + 22, p.y);
    ctx.moveTo(p.x, p.y - 22); ctx.lineTo(p.x, p.y - 8);
    ctx.moveTo(p.x, p.y + 8); ctx.lineTo(p.x, p.y + 22);
    ctx.stroke();
    ctx.strokeStyle = '#ff2d95'; ctx.lineWidth = 2.6; ctx.stroke();
  }
  // Era ribbon: the pair reads in two seconds.
  ctx.fillStyle = era === 'past' ? '#4a3620' : '#101018';
  ctx.beginPath(); ctx.roundRect(rect.x + 8, rect.y + 8, 168, 34, 8); ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = era === 'past' ? '#f2d492' : '#37e6ff'; ctx.stroke();
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = era === 'past' ? '#f2d492' : '#37e6ff';
  ctx.fillText(era === 'past' ? '1926 · SEPIA' : '2026 · NEON', rect.x + 92, rect.y + 26);
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.lineWidth = 3.4; ctx.strokeStyle = INK;
  const tag = `STREET ${game.streetIndex + 1}/10`;
  ctx.strokeText(tag, rect.x + rect.w - 12, rect.y + 24);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(tag, rect.x + rect.w - 12, rect.y + 24);
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = era === 'past' ? '#8a5a2b' : '#37e6ff';
  ctx.stroke();
}
