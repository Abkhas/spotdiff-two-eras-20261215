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
  // Dusk in both centuries, always: 1926 is amber/terracotta, 2026 is
  // indigo/magenta, and even a "day" street is late-afternoon gold so
  // the pair shares one low sun. Night deepens the same hues.
  if (era === 'past') {
    return {
      skyTop: sky === 'night' ? '#33222e' : sky === 'dusk' ? '#8a4a3a' : '#c47a44',
      skyMid: sky === 'night' ? '#5e3a34' : sky === 'dusk' ? '#d98a4e' : '#e8a860',
      skyBot: sky === 'night' ? '#8a5a3e' : sky === 'dusk' ? '#f2c078' : '#f6d492',
      buildings: ['#b57a4e', '#9c6242', '#c08a58', '#8f5a40', '#a8744c'],
      roofs: '#4a2e22',
      windows: '#ffd98a',
      road: '#6e5138', pavement: '#b08a5e',
      tram: '#7d4a32', tramTrim: '#f2d492',
      sign: '#4a3620', signText: '#f2d492',
      lamp: '#ffca6a', figure: '#33241a',
    };
  }
  return {
    skyTop: sky === 'night' ? '#070b28' : sky === 'dusk' ? '#1c1448' : '#2a2a6e',
    skyMid: sky === 'night' ? '#1c1448' : sky === 'dusk' ? '#5e2060' : '#7c2d6e',
    skyBot: sky === 'night' ? '#3a1a52' : sky === 'dusk' ? '#c24a6e' : '#e87a5e',
    buildings: ['#2e2a52', '#3a3264', '#282448', '#42386e', '#322c5a'],
    roofs: '#121024',
    windows: '#ffe98a',
    road: '#1c1c34', pavement: '#34345a',
    tram: '#123a6e', tramTrim: '#37e6ff',
    sign: '#101018', signText: '#37e6ff',
    lamp: '#aef4ff', figure: '#0d0d1c',
  };
}

function drawSky(ctx, rect, era, street, pal, rng) {
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h * 0.78);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(0.55, pal.skyMid);
  g.addColorStop(1, pal.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // Sun or moon, same place in both centuries, with a dusk halo so the
  // light source is visible, not just a disc.
  const sx = rect.x + rect.w * 0.86;
  const sy = rect.y + rect.h * 0.13;
  const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 86);
  halo.addColorStop(0, era === 'past' ? 'rgba(255,196,96,0.85)' : 'rgba(255,150,110,0.7)');
  halo.addColorStop(0.45, era === 'past' ? 'rgba(255,160,70,0.32)' : 'rgba(255,45,150,0.26)');
  halo.addColorStop(1, 'rgba(255,160,70,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(sx, sy, 86, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.arc(sx, sy, street.sky === 'day' ? 24 : 17, 0, Math.PI * 2);
  ctx.fillStyle = street.sky === 'night' ? '#eef2e2' : era === 'past' ? '#ffdf9a' : '#ffc08a';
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
  ctx.fillStyle = era === 'past' ? 'rgba(250,214,160,0.8)' : 'rgba(255,170,190,0.5)';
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
    // Shop sign band + door + awning at street level. The label itself is
    // painted later as a foreground pill (drawShopSigns) so no plant,
    // decoy, tram or passer-by can ever clip a shop name.
    ctx.fillStyle = pal.sign;
    ctx.fillRect(bx + 4, base - 50, bw - 8, 24);
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK;
    ctx.strokeRect(bx + 4, base - 50, bw - 8, 24);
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
    const glow = ctx.createRadialGradient(lx, top - 8, 2, lx, top - 8, 48);
    glow.addColorStop(0, era === 'past' ? 'rgba(255,202,106,0.8)' : 'rgba(120,240,255,0.75)');
    glow.addColorStop(1, 'rgba(255,202,106,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, top - 8, 48, 0, Math.PI * 2); ctx.fill();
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

function drawTram(ctx, rect, era, pal, t = 0) {
  const w = rect.w * 0.42;
  const h = rect.h * 0.15;
  const x = rect.x + rect.w * 0.29;
  // Raised a touch so the destination pill under the tram (drawTramLabel)
  // clears the wheels, the road and the panel's bottom edge.
  const y = rect.y + rect.h * 0.775 + Math.sin(t * 7) * 0.7; // idle sway on rails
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
    // Passenger silhouettes: same riders, era hats, both centuries.
    if (i !== 2) {
      ctx.fillStyle = era === 'past' ? '#5d4030' : '#232338';
      ctx.beginPath(); ctx.arc(wx + 15, y + 10 + h * 0.3, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(wx + 6, y + 10 + h * 0.38, 18, h * 0.16);
      if (era === 'past') ctx.fillRect(wx + 5, y + 10 + h * 0.3 - 9, 20, 3.6);
      else ctx.fillRect(wx + 8, y + 10 + h * 0.3 - 10, 14, 4.4);
    }
  }
  // Headlamp glow + route disc.
  const lampGlow = ctx.createRadialGradient(x + w - 6, y + h * 0.52, 2, x + w - 6, y + h * 0.52, 30);
  lampGlow.addColorStop(0, era === 'past' ? 'rgba(255,220,140,0.85)' : 'rgba(160,240,255,0.85)');
  lampGlow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath(); ctx.arc(x + w - 6, y + h * 0.52, 30, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 16, y + h * 0.82, 11, 0, Math.PI * 2);
  ctx.fillStyle = era === 'past' ? '#f2d492' : '#37e6ff'; ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText('7', x + 16, y + h * 0.82 + 1);
  // The tram's name is NOT painted here: a plant on the tram-centre slot
  // (gramophone, rotary phone, penny-farthing) and its found ring sit
  // exactly where a centred label would go. drawTramLabel paints it as a
  // foreground destination pill under the tram instead, after the rings.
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

// Foreground tram destination pill, centred under the tram between its
// wheels and painted after plants and found rings, so no ring, plant or
// passer-by can ever cover the tram's name in either century.
function drawTramLabel(ctx, rect, era, pal) {
  const label = era === 'past' ? 'TRAM No. 7' : 'TRAM 7 · ELECTRIC';
  ctx.font = '900 13px system-ui, sans-serif';
  const pw = ctx.measureText(label).width + 26;
  // Offset away from the centre seam: the catch toast sits there.
  const cx = rect.x + rect.w * (era === 'past' ? 0.34 : 0.66);
  const cy = rect.y + rect.h * 0.962;
  ctx.beginPath(); ctx.roundRect(cx - pw / 2, cy - 11, pw, 22, 11);
  ctx.fillStyle = pal.tram; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = pal.tramTrim; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = era === 'past' ? '#f2d492' : '#ffffff';
  ctx.fillText(label, cx, cy + 1);
}

// Foreground shop labels: one opaque pill per building, text condensed
// horizontally to fit the pill, so the full name always reads inside the
// panel (WATCHMAKER, PHARMACY+, STREETWEAR…) whatever stands in front.
function drawShopSigns(ctx, rect, era, street, pal) {
  const base = rect.y + rect.h * 0.78;
  let bx = rect.x;
  street.heights.forEach((hgt, i) => {
    const bw = rect.w * BUILDING_W[i];
    const name = street.shops[i][era === 'past' ? 0 : 1];
    const pw = bw - 8;
    ctx.beginPath(); ctx.roundRect(bx + 4, base - 50, pw, 24, 5);
    ctx.fillStyle = pal.sign; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = era === 'future' ? '#37e6ff' : INK; ctx.stroke();
    ctx.font = '900 13.5px system-ui, sans-serif';
    const tw = ctx.measureText(name).width;
    const squeeze = Math.min(1, (pw - 10) / tw);
    ctx.save();
    ctx.translate(bx + bw / 2, base - 37.5);
    ctx.scale(squeeze, 1);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = era === 'future' && i % 2 ? '#ff8ac2' : pal.signText;
    ctx.fillText(name, 0, 0);
    ctx.restore();
    bx += bw;
  });
}

// Dense street life, identical positions in both centuries: market stall,
// kiosk crates, a crowd with bags and a dog, pigeons, string lights,
// blade signs, rooftop mast. Only the skin (colours, goods, glyphs) is
// era-true, so the pair stays near-identical and plants stay fair.
function drawPerson(ctx, x, feetY, s, coat, hat, era, t, phase) {
  const bob = Math.sin(t * 2.2 + phase) * 1.1;
  // Contact shadow: feet plant on the pavement instead of floating.
  ctx.beginPath();
  ctx.ellipse(x + 3 * s, feetY + 2, 13 * s, 3.6 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,12,24,0.34)';
  ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 7 * s, feetY - 8 * s + bob);
  ctx.quadraticCurveTo(x - 8 * s, feetY - 30 * s + bob, x, feetY - 32 * s + bob);
  ctx.quadraticCurveTo(x + 8 * s, feetY - 30 * s + bob, x + 7 * s, feetY - 8 * s + bob);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillRect(x - 6 * s, feetY - 9 * s, 4.6 * s, 9 * s);
  ctx.fillRect(x + 1.6 * s, feetY - 9 * s, 4.6 * s, 9 * s);
  ctx.beginPath(); ctx.arc(x, feetY - 38 * s + bob, 6.4 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c9a0'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = hat;
  if (era === 'past') { // bowler / flat cap brim
    ctx.fillRect(x - 9 * s, feetY - 44 * s + bob, 18 * s, 3.4 * s);
    ctx.beginPath(); ctx.arc(x, feetY - 44 * s + bob, 6 * s, Math.PI, 0); ctx.fill();
  } else { // cap + headphones band
    ctx.beginPath(); ctx.arc(x, feetY - 41 * s + bob, 6.8 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(x + 4 * s, feetY - 43 * s + bob, 8 * s, 3 * s);
  }
  // Shopping bag in one hand.
  ctx.fillStyle = era === 'past' ? '#c2a87e' : '#ffd23e';
  ctx.fillRect(x + 8 * s, feetY - 22 * s + bob, 8 * s, 10 * s);
  ctx.lineWidth = 1.6; ctx.strokeStyle = INK;
  ctx.strokeRect(x + 8 * s, feetY - 22 * s + bob, 8 * s, 10 * s);
}

function drawStreetLife(ctx, rect, era, street, pal, t) {
  const past = era === 'past';
  const base = rect.y + rect.h * 0.78;
  const rng = mulberry32(street.seed + 4242);
  const coats = past
    ? ['#5d4030', '#44503c', '#6e3a34', '#3c4458', '#71563a', '#54423a']
    : ['#ff2d95', '#123a9e', '#0e7a6e', '#7c4dff', '#e85d1e', '#232338'];
  // String lights sagging across the facades, bulbs era-coloured.
  for (const [fy, sag] of [[0.315, 20], [0.42, 15]]) {
    const y0 = rect.y + rect.h * fy;
    ctx.strokeStyle = past ? 'rgba(60,40,24,0.7)' : 'rgba(160,230,255,0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rect.x + 4, y0);
    ctx.quadraticCurveTo(rect.x + rect.w / 2, y0 + sag * 2, rect.x + rect.w - 4, y0);
    ctx.stroke();
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const bx2 = rect.x + 4 + f * (rect.w - 8);
      const by2 = y0 + sag * 2 * 2 * f * (1 - f) + 4;
      const flicker = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
      ctx.beginPath(); ctx.arc(bx2, by2, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = past ? `rgba(255,202,106,${flicker})`
        : ['#ff2d95', '#37e6ff', '#ffd23e'][i % 3];
      ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  // Rooftop mast + pigeons on the fourth roof, same silhouette both eras:
  // a telegraph pole in 1926, a 5G mast in 2026.
  let bx = rect.x;
  const roofs = street.heights.map((hgt, i) => {
    const bw = rect.w * BUILDING_W[i];
    const top = base - (hgt / 100) * rect.h * 0.72;
    const r = { x: bx, bw, top };
    bx += bw;
    return r;
  });
  const mast = roofs[3];
  const mx = mast.x + mast.bw * 0.3;
  ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(mx, mast.top - 8); ctx.lineTo(mx, mast.top - 52); ctx.stroke();
  ctx.lineWidth = 2.6;
  for (const dy of [-52, -42]) {
    ctx.beginPath(); ctx.moveTo(mx - 17, mast.top + dy); ctx.lineTo(mx + 17, mast.top + dy); ctx.stroke();
  }
  if (!past) {
    ctx.fillStyle = '#37e6ff';
    ctx.fillRect(mx - 5, mast.top - 64, 10, 14);
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.strokeRect(mx - 5, mast.top - 64, 10, 14);
    ctx.beginPath(); ctx.arc(mx, mast.top - 68, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = Math.sin(t * 4) > 0 ? '#ff2d55' : '#7a1020'; ctx.fill();
  }
  // Chimney smoke (1926 coal) / kitchen steam (2026), drifting with t.
  const chim = roofs[1];
  for (let i = 0; i < 4; i++) {
    const f = ((t * 0.14 + i * 0.25) % 1);
    ctx.beginPath();
    ctx.arc(chim.x + chim.bw * 0.68 + 6 + f * 20, chim.top - 30 - f * 34, 5 + f * 8, 0, Math.PI * 2);
    ctx.fillStyle = past ? `rgba(240,230,210,${0.5 - f * 0.38})` : `rgba(220,240,255,${0.42 - f * 0.32})`;
    ctx.fill();
  }
  // Pigeons in a row on the second roof slab.
  for (let i = 0; i < 5; i++) {
    const px = roofs[1].x + 14 + i * 15;
    const py = roofs[1].top - 13 + Math.sin(t * 5 + i * 2) * 0.8;
    ctx.fillStyle = past ? '#6e6258' : '#4a5a7a';
    ctx.beginPath(); ctx.ellipse(px, py, 6, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 5.4, py - 3.6, 2.8, 0, Math.PI * 2); ctx.fill();
  }
  // Blade signs jutting from two facades.
  const blades = past ? [['TEA', 0], ['INN', 2]] : [['24H', 0], ['QR→', 2]];
  for (const [glyph, bi] of blades) {
    const r = roofs[bi];
    const sx = r.x + r.bw - 4;
    const sy = base - 158;
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, sy - 16); ctx.lineTo(sx + 30, sy - 16); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(sx + 6, sy - 14, 38, 26, 5);
    ctx.fillStyle = past ? '#4a3620' : '#101018'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = past ? '#f2d492' : '#ff2d95'; ctx.stroke();
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = past ? '#f2d492' : '#ff8ac2';
    ctx.fillText(glyph, sx + 25, sy);
  }
  // Window boxes (1926 flowers) / AC units (2026) under fixed windows.
  for (const [bi, col, row] of [[0, 1, 1], [2, 0, 0], [4, 2, 1], [3, 1, 0]]) {
    const r = roofs[bi];
    const wx = r.x + 12 + col * ((r.bw - 24) / 3);
    const wy = r.top + 16 + row * 46 + 30;
    if (wy > base - 56) continue;
    ctx.fillStyle = past ? '#7d4a32' : '#c8ccd8';
    ctx.fillRect(wx - 2, wy, 24, 9);
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.strokeRect(wx - 2, wy, 24, 9);
    if (past) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(wx + 3 + i * 6, wy - 1, 3, 0, Math.PI * 2);
        ctx.fillStyle = ['#c2504a', '#e8a91c', '#d97b9e'][i % 3]; ctx.fill();
      }
    } else {
      ctx.strokeStyle = '#6e7686'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(wx + 2, wy + 2.4 + i * 2.6); ctx.lineTo(wx + 18, wy + 2.4 + i * 2.6); ctx.stroke();
      }
    }
  }
  // Market stall, left foreground: striped canopy, crates of goods, vendor.
  const stallX = rect.x + rect.w * 0.015;
  const stallW = rect.w * 0.21;
  const counterY = base + 26;
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  for (const fx of [0.06, 0.94]) {
    ctx.beginPath();
    ctx.moveTo(stallX + stallW * fx, counterY + 16);
    ctx.lineTo(stallX + stallW * fx, base - 34);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(stallX + (stallW / 6) * i, base - 34);
    ctx.lineTo(stallX + (stallW / 6) * (i + 1), base - 34);
    ctx.lineTo(stallX + (stallW / 6) * (i + 1) - 4, base - 16);
    ctx.lineTo(stallX + (stallW / 6) * i + 4, base - 16);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? (past ? '#f2e3c2' : '#ffffff') : (past ? '#a33b32' : '#ff2d95');
    ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
  }
  drawPerson(ctx, stallX + stallW * 0.5, counterY + 4, 0.92, coats[1], past ? '#3a2a20' : '#101018', era, t, 1.3);
  ctx.fillStyle = past ? '#8a5a2b' : '#232338';
  ctx.fillRect(stallX, counterY, stallW, 18);
  ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.strokeRect(stallX, counterY, stallW, 18);
  const goods = past ? ['#d97b2e', '#a33b32', '#7d8b5a'] : ['#ffd23e', '#ff2d95', '#37e6ff'];
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(stallX + 12 + c * (stallW / 3) + (i % 3) * 11, counterY - 3 - Math.floor(i / 3) * 8, 5.6, 0, Math.PI * 2);
      ctx.fillStyle = goods[c]; ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  // Right foreground: crate stack, barrels, a leaning bicycle / e-bike.
  const crateX = rect.x + rect.w * 0.845;
  for (const [dx, dy, s] of [[0, 0, 30], [32, 0, 26], [14, -27, 27]]) {
    ctx.fillStyle = past ? '#9c7050' : '#3a3a5c';
    ctx.fillRect(crateX + dx, base + 44 - s + dy, s, s);
    ctx.lineWidth = 2; ctx.strokeStyle = INK;
    ctx.strokeRect(crateX + dx, base + 44 - s + dy, s, s);
    ctx.beginPath();
    ctx.moveTo(crateX + dx, base + 44 - s + dy); ctx.lineTo(crateX + dx + s, base + 44 + dy);
    ctx.moveTo(crateX + dx + s, base + 44 - s + dy); ctx.lineTo(crateX + dx, base + 44 + dy);
    ctx.lineWidth = 1.4; ctx.stroke();
  }
  for (const fx of [0.775, 0.81]) {
    const bx3 = rect.x + rect.w * fx;
    ctx.fillStyle = past ? '#7d4a32' : '#123a6e';
    ctx.beginPath(); ctx.roundRect(bx3, base + 12, 20, 32, 6); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = past ? '#e8d9ae' : '#37e6ff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(bx3 + 1, base + 22); ctx.lineTo(bx3 + 19, base + 22); ctx.stroke();
  }
  const bikeX = rect.x + rect.w * 0.735;
  const bikeY = base + 46;
  ctx.strokeStyle = past ? '#3a2a18' : '#37e6ff'; ctx.lineWidth = 2.6;
  for (const dx of [-17, 17]) {
    ctx.beginPath(); ctx.arc(bikeX + dx, bikeY - 11, 11, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(bikeX - 17, bikeY - 11); ctx.lineTo(bikeX - 2, bikeY - 26);
  ctx.lineTo(bikeX + 13, bikeY - 26); ctx.lineTo(bikeX + 17, bikeY - 11);
  ctx.moveTo(bikeX - 2, bikeY - 26); ctx.lineTo(bikeX + 2, bikeY - 11);
  ctx.lineTo(bikeX - 17, bikeY - 11);
  ctx.stroke();
  // The crowd: same walkers both centuries, clear of the tram and signs.
  const crowd = [[0.252, 1.0], [0.728, 0.95], [0.955, 0.88]];
  crowd.forEach(([f, s], i) => {
    drawPerson(ctx, rect.x + rect.w * f, base + 30, s, coats[(i + 2) % coats.length],
      past ? '#2c2018' : '#101018', era, t, i * 1.9 + rng() * 0.4);
  });
  // A child holding the left walker's hand, clear of the tram's label.
  drawPerson(ctx, rect.x + rect.w * 0.278, base + 30, 0.58, coats[4], past ? '#6e3a34' : '#ffd23e', era, t, 4.1);
  const dogX = rect.x + rect.w * 0.925;
  const dogY = base + 44;
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(rect.x + rect.w * 0.955 - 8, base + 12);
  ctx.quadraticCurveTo(dogX + 8, dogY - 22, dogX + 12, dogY - 13);
  ctx.stroke();
  ctx.fillStyle = past ? '#8a6a4a' : '#5a4a3a';
  ctx.beginPath(); ctx.ellipse(dogX, dogY - 10, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(dogX + 15, dogY - 16, 6.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(dogX + 12, dogY - 21); ctx.lineTo(dogX + 9, dogY - 27); ctx.lineTo(dogX + 16, dogY - 22); ctx.closePath(); ctx.fill();
  for (const dx of [-10, -3, 7, 12]) ctx.fillRect(dogX + dx, dogY - 5, 3.6, 6);
  ctx.beginPath();
  ctx.moveTo(dogX - 14, dogY - 13);
  ctx.quadraticCurveTo(dogX - 22, dogY - 20 + Math.sin(t * 6) * 2.4, dogX - 20, dogY - 24);
  ctx.lineWidth = 3; ctx.strokeStyle = past ? '#8a6a4a' : '#5a4a3a'; ctx.stroke();
  // Pigeons pecking the road, puddle shine in 2026 / worn cobbles in 1926.
  for (const [f, ph] of [[0.12, 0], [0.17, 2.2], [0.8, 4.0]]) {
    const px = rect.x + rect.w * f;
    const py = base + 66 + Math.sin(t * 7 + ph) * 1.2;
    ctx.fillStyle = past ? '#7a6e60' : '#5a6e96';
    ctx.beginPath(); ctx.ellipse(px, py, 7.4, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 6.6, py - 4 + Math.max(0, Math.sin(t * 3 + ph)) * 3, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(rect.x + rect.w * 0.16, base + 82, 52, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = past ? 'rgba(246,232,196,0.35)' : 'rgba(55,230,255,0.4)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(rect.x + rect.w * 0.85, base + 84, 44, 6.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = past ? 'rgba(246,232,196,0.3)' : 'rgba(255,45,150,0.38)';
  ctx.fill();
  // Foreground depth: the road darkens toward the viewer, the stall and
  // crates throw contact shadows, and two cropped silhouettes (same
  // spots, era hats) stand closest to the camera in the bottom corners,
  // clear of every slot, label and the tram pill.
  const shade = ctx.createLinearGradient(0, base + 30, 0, rect.y + rect.h);
  shade.addColorStop(0, 'rgba(20,12,24,0)');
  shade.addColorStop(1, 'rgba(20,12,24,0.30)');
  ctx.fillStyle = shade;
  ctx.fillRect(rect.x, base + 30, rect.w, rect.y + rect.h - base - 30);
  ctx.beginPath();
  ctx.ellipse(stallX + stallW / 2 + 6, counterY + 21, stallW * 0.54, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(crateX + 34, base + 47, 46, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,12,24,0.36)';
  ctx.fill();
  for (const [fx, flip] of [[0.035, 1], [0.972, -1]]) {
    const px = rect.x + rect.w * fx;
    const py = rect.y + rect.h + 6;
    ctx.fillStyle = past ? '#2c2018' : '#0d0d1c';
    ctx.beginPath();
    ctx.moveTo(px - 26 * flip, py);
    ctx.quadraticCurveTo(px - 24 * flip, py - 34, px, py - 38);
    ctx.quadraticCurveTo(px + 24 * flip, py - 34, px + 26 * flip, py);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(px, py - 47, 11.5, 0, Math.PI * 2); ctx.fill();
    if (past) { // bowler brim + dome
      ctx.fillRect(px - 17, py - 56, 34, 4.6);
      ctx.beginPath(); ctx.arc(px, py - 56, 10.5, Math.PI, 0); ctx.fill();
    } else { // cap + headphone band, neon rim
      ctx.beginPath(); ctx.arc(px, py - 50, 12, Math.PI, 0); ctx.fill();
      ctx.fillRect(px + (flip > 0 ? 6 : -20), py - 54, 14, 4.4);
      ctx.strokeStyle = 'rgba(55,230,255,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py - 47, 12.5, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
    }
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

// A burned decoy must never read as a found plant: no ring at all.
// The object is greyed out, slashed corner to corner, and stamped with a
// tilted DECOY pill naming the accusations it cost. Found = green ring
// with a number; burned = grey + slash + stamp. Opposite shapes.
function drawBurnedMark(ctx, rect, x, y, cost = 1) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 33, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(96,96,104,0.58)'; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(40,40,48,0.85)';
  ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x - 27, y + 27); ctx.lineTo(x + 27, y - 27); ctx.stroke();
  ctx.strokeStyle = '#c2261b'; ctx.lineWidth = 6.4;
  ctx.beginPath(); ctx.moveTo(x - 27, y + 27); ctx.lineTo(x + 27, y - 27); ctx.stroke();
  // The stamp, clamped inside the panel so edge decoys still read, and
  // flipped above the object when below would cover a shop label.
  const sx = Math.max(rect.x + 47, Math.min(rect.x + rect.w - 47, x));
  const signBandY = rect.y + rect.h * 0.78 - 50;
  const sy = y + 44 > signBandY && y < signBandY + 30 ? y - 42 : y + 30;
  ctx.translate(sx, sy);
  ctx.rotate(-0.1);
  ctx.beginPath(); ctx.roundRect(-45, -13, 90, 26, 6);
  ctx.fillStyle = '#2a2a32'; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#ff5a4a'; ctx.stroke();
  ctx.font = '900 14.5px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`✕ DECOY −${cost}`, 0, 1);
  ctx.restore();
}

function drawHintPill(ctx, x, y, label) {
  ctx.font = '900 13px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 22;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 13, w, 26, 13);
  ctx.fillStyle = '#ffd23e'; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText(label, x, y + 1);
}

// Dusk grade over the built street only (before decoys, plants, shop
// labels and rings): a warm horizon wash, cool top shade and a soft
// vignette. The things you must spot stay ungraded and pop against it.
function drawDuskGrade(ctx, rect, era) {
  const wash = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  wash.addColorStop(0, era === 'past' ? 'rgba(70,36,60,0.20)' : 'rgba(10,8,48,0.28)');
  wash.addColorStop(0.55, 'rgba(0,0,0,0)');
  wash.addColorStop(0.82, era === 'past' ? 'rgba(255,150,60,0.14)' : 'rgba(255,45,150,0.12)');
  wash.addColorStop(1, 'rgba(16,8,28,0.34)');
  ctx.fillStyle = wash;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  const cx = rect.x + rect.w / 2; const cy = rect.y + rect.h * 0.46;
  const vig = ctx.createRadialGradient(cx, cy, rect.w * 0.34, cx, cy, rect.w * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(12,6,24,0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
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
  drawTram(ctx, rect, era, pal, t);
  drawStreetLife(ctx, rect, era, street, pal, t);
  drawDuskGrade(ctx, rect, era);
  // Decoys first (honest in both panels), then plants on their wrong side.
  for (const item of game.layout.items) {
    if (item.type !== 'decoy') continue;
    const p = slotPoint(rect, item.slot.nx, item.slot.ny);
    drawDecoyObject(ctx, item, era, p.x, p.y, t);
  }
  for (const item of game.layout.items) {
    if (item.type !== 'plant') continue;
    const p = slotPoint(rect, item.slot.nx, item.slot.ny);
    if (item.wrongEra === era) drawPlantObject(ctx, item, p.x, p.y, t);
  }
  // Burned-decoy stamps, then shop labels over everything street-level
  // (a grey wash on the sign band can never eat a label), then the green
  // found rings over the labels.
  for (const item of game.layout.items) {
    if (item.type !== 'decoy' || !item.burned) continue;
    const p = slotPoint(rect, item.slot.nx, item.slot.ny);
    drawBurnedMark(ctx, rect, p.x, p.y, item.burnCost || 1);
  }
  drawShopSigns(ctx, rect, era, street, pal);
  for (const item of game.layout.items) {
    if (item.type !== 'plant' || !item.found) continue;
    const p = slotPoint(rect, item.slot.nx, item.slot.ny);
    drawFoundRing(ctx, p.x, p.y, item.foundOrder, t);
  }
  drawTramLabel(ctx, rect, era, pal);
  // Sparkle burst where the last plant was caught (feel, not information).
  if (game.fx) {
    for (const fx of game.fx) {
      if (fx.era !== era) continue;
      const age = t - fx.t0;
      if (age < 0 || age > 0.9) continue;
      const p = slotPoint(rect, fx.nx, fx.ny);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + age * 2;
        const d = 14 + age * 52;
        ctx.beginPath();
        ctx.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 3.4 - age * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,210,62,${1 - age})`;
        ctx.fill();
      }
    }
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
      drawHintPill(ctx, qx + rect.w / 4, qy + 24,
        `HINT QUADRANT −${game.hint.price || 20} SCORE`);
    } else {
      // Exact hint: dashed gold ring + price pill — never the solid green
      // found ring, so a bought hint can't be mistaken for a catch.
      const p = slotPoint(rect, game.hint.nx, game.hint.ny);
      ctx.beginPath(); ctx.arc(p.x, p.y, 42 + Math.sin(t * 5) * 4, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23e';
      ctx.setLineDash([10, 7]); ctx.stroke(); ctx.setLineDash([]);
      drawHintPill(ctx, p.x, p.y - 58, `HINT −${game.hint.price || 75} SCORE`);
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
