// era-objects.js — one job: draw every plant and decoy as a big, bold,
// readable shape. Plants wear the wrong century's colours loudly; decoys
// wear each era's own colours honestly. No images, no network: pure canvas.

const INK = '#1d1226';

function box(ctx, x, y, w, h, fill, r = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function disc(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function line(ctx, x1, y1, x2, y2, colour, w = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function label(ctx, text, x, y, colour = '#ffffff') {
  ctx.font = '900 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
}

// A soft halo behind a plant so the wrong century pops at contact-sheet
// size without a text label giving the hunt away in normal play.
function plantHalo(ctx, x, y, r, wrongEra) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, wrongEra === 'past' ? 'rgba(255,45,150,0.42)' : 'rgba(255,190,60,0.48)');
  g.addColorStop(0.62, wrongEra === 'past' ? 'rgba(55,230,255,0.20)' : 'rgba(255,140,30,0.22)');
  g.addColorStop(1, 'rgba(255,45,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPlantObject(ctx, item, x, y, t = 0) {
  plantHalo(ctx, x, y, 47, item.wrongEra);
  const bob = Math.sin(t * 2 + x * 0.05) * 1.6;
  ctx.save();
  ctx.translate(x, y + bob);
  // Plants are drawn a fifth larger than the honest street furniture:
  // era-wrong must stay obvious when the cover shrinks to 768 wide,
  // while decoys (drawn unscaled) stay the subtler difference.
  ctx.scale(1.18, 1.18);
  switch (item.kind) {
    case 'drone': {
      for (const [dx, dy] of [[-22, -14], [22, -14], [-22, 12], [22, 12]]) {
        line(ctx, 0, 0, dx, dy, INK, 3.4);
        ctx.beginPath();
        ctx.ellipse(dx, dy, 13, 4.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(120,240,255,0.85)';
        ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      }
      box(ctx, -15, -11, 30, 22, '#232338', 7);
      disc(ctx, 0, 0, 7, '#ff2d55');
      disc(ctx, 0, 0, 3, '#ffffff');
      break;
    }
    case 'phone-sign': {
      box(ctx, -14, -30, 28, 58, '#101018', 7);
      box(ctx, -10, -24, 20, 42, '#37e6ff', 3);
      label(ctx, '5G', 0, -10, '#101018');
      label(ctx, 'APP', 0, 5, '#101018');
      disc(ctx, 0, 23, 3.4, '#ffffff');
      break;
    }
    case 'led-arrow': {
      ctx.beginPath();
      ctx.moveTo(-30, -9); ctx.lineTo(8, -9); ctx.lineTo(8, -22);
      ctx.lineTo(32, 0); ctx.lineTo(8, 22); ctx.lineTo(8, 9);
      ctx.lineTo(-30, 9); ctx.closePath();
      ctx.fillStyle = '#ff2d95'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      label(ctx, 'SALE', -8, 0);
      break;
    }
    case 'e-scooter': {
      line(ctx, -24, 20, 16, 20, '#37e6ff', 6);
      line(ctx, 16, 20, 24, -18, '#37e6ff', 5);
      line(ctx, 13, -20, 30, -20, INK, 5);
      disc(ctx, -24, 23, 8, '#232338'); disc(ctx, 18, 23, 8, '#232338');
      box(ctx, -12, 8, 22, 9, '#ff2d95', 4);
      label(ctx, 'e', -1, 12.5);
      break;
    }
    case 'solar-panel': {
      ctx.save(); ctx.transform(1, -0.22, 0, 1, 0, 0);
      box(ctx, -30, -20, 60, 38, '#1450c8', 3);
      for (let i = 1; i < 4; i++) line(ctx, -30 + i * 15, -20, -30 + i * 15, 18, '#9fdcff', 2);
      line(ctx, -30, -1, 30, -1, '#9fdcff', 2);
      ctx.restore();
      line(ctx, -8, 22, -14, 32, INK, 4); line(ctx, 12, 18, 18, 32, INK, 4);
      break;
    }
    case 'vr-statue': {
      disc(ctx, 0, -18, 13, '#b9b3a4');
      box(ctx, -16, -25, 32, 14, '#101018', 6);
      box(ctx, -12, -22, 24, 8, '#37e6ff', 3);
      box(ctx, -10, -4, 20, 24, '#b9b3a4', 5);
      box(ctx, -20, 20, 40, 10, '#8d8672', 2);
      break;
    }
    case 'barcode': {
      // White scan-poster with a magenta frame: impossible in sepia.
      box(ctx, -27, -33, 54, 66, '#ff2d95', 4);
      box(ctx, -24, -30, 48, 60, '#ffffff', 3);
      let bx = -17;
      for (const w of [3, 1.6, 4.4, 1.6, 2.6, 5, 1.6, 3.4, 2, 4]) {
        ctx.fillStyle = INK; ctx.fillRect(bx, -20, w, 32); bx += w + 2.2;
      }
      label(ctx, 'SCAN ME', 0, 21, INK);
      break;
    }
    case 'robot-dog': {
      box(ctx, -24, -10, 40, 20, '#cfd8e6', 8);
      box(ctx, 12, -20, 20, 18, '#cfd8e6', 6);
      disc(ctx, 26, -12, 4, '#ff2d55');
      line(ctx, 20, -20, 26, -32, INK, 3); disc(ctx, 27, -34, 4, '#37e6ff');
      for (const dx of [-17, -5, 8]) { line(ctx, dx, 9, dx - 3, 26, INK, 5); }
      line(ctx, -24, -6, -34, -18, INK, 4);
      break;
    }
    case 'gramophone': {
      // Brass horn a century late: the loudest sepia shape in the neon
      // panel, with a pale rim so it pops off the dark tram behind it.
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.lineTo(40, -40); ctx.lineTo(47, 10); ctx.closePath();
      ctx.fillStyle = '#f0b41e'; ctx.fill(); ctx.lineWidth = 3.4; ctx.strokeStyle = '#fff3d6'; ctx.stroke();
      ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      disc(ctx, 41, -15, 18, '#ffd23e');
      disc(ctx, 41, -15, 9.5, '#e8a91c');
      disc(ctx, 41, -15, 4, '#7a4a21');
      box(ctx, -30, 6, 46, 22, '#8a5a2b', 3);
      disc(ctx, -9, 6, 14, '#241a12'); disc(ctx, -9, 6, 4.6, '#ffd23e');
      label(ctx, '1926', -9, 20, '#f2d492');
      break;
    }
    case 'oil-lamp': {
      box(ctx, -8, -28, 16, 30, 'rgba(255,214,120,0.9)', 7);
      ctx.beginPath();
      ctx.moveTo(0, -20); ctx.quadraticCurveTo(7, -8, 0, -2);
      ctx.quadraticCurveTo(-7, -8, 0, -20);
      ctx.fillStyle = '#ff8a1e'; ctx.fill();
      box(ctx, -15, 2, 30, 16, '#8a5a1e', 4);
      line(ctx, 15, 6, 26, -8, INK, 3.4);
      box(ctx, -18, 18, 36, 7, '#5d3c12', 2);
      break;
    }
    case 'horse-cart': {
      // Wooden cart + horse beside a light-tram: sepia timber, brass
      // wheel rims and a hay load, so the wrong century reads at a
      // glance even in the panel's bottom corner.
      ctx.scale(1.1, 1.1);
      box(ctx, -38, -14, 44, 24, '#9c6a34', 3);
      for (let i = 0; i < 4; i++) line(ctx, -34 + i * 11, -14, -34 + i * 11, 10, '#5d3c12', 2.6);
      for (const [hx, hy] of [[-30, -18], [-16, -21], [-2, -18]]) {
        ctx.beginPath(); ctx.ellipse(hx, hy, 10, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#e8c95a'; ctx.fill();
        ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      }
      disc(ctx, -24, 19, 13.5, '#6e451c'); disc(ctx, -24, 19, 5, '#ffd23e');
      line(ctx, 4, -4, 14, -6, '#5d3c12', 3.4); // shafts to the horse
      ctx.beginPath(); ctx.ellipse(23, -5, 18, 11, -0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#5d3c22'; ctx.fill(); ctx.strokeStyle = '#f2d492'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      box(ctx, 32, -25, 16, 12, '#5d3c22', 4);
      disc(ctx, 44, -19, 2.2, '#ffffff');
      line(ctx, 34, -25, 30, -33, INK, 3.4); // ear
      for (const dx of [13, 30]) line(ctx, dx, 4, dx, 26, INK, 4.8);
      break;
    }
    case 'rotary-phone': {
      box(ctx, -24, 2, 48, 24, '#191922', 6);
      disc(ctx, 0, 13, 13, '#f2ead8'); disc(ctx, 0, 13, 5, '#191922');
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        disc(ctx, Math.cos(a) * 9.5, 13 + Math.sin(a) * 9.5, 2.1, INK);
      }
      box(ctx, -27, -14, 54, 12, '#191922', 6);
      disc(ctx, -22, -8, 8, '#23232e'); disc(ctx, 22, -8, 8, '#23232e');
      break;
    }
    case 'typewriter': {
      box(ctx, -20, -32, 40, 30, '#ffffff', 2);
      for (let i = 0; i < 4; i++) line(ctx, -14, -24 + i * 6, 14, -24 + i * 6, '#8a93a6', 2.2);
      box(ctx, -30, -4, 60, 24, '#2c2c38', 5);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) {
        disc(ctx, -21 + i * 7, 3 + r * 9, 2.8, '#f2ead8');
      }
      line(ctx, -30, -6, 30, -6, '#c8ccd8', 5);
      break;
    }
    case 'penny-farthing': {
      ctx.beginPath(); ctx.arc(-6, 2, 27, 0, Math.PI * 2);
      ctx.lineWidth = 4; ctx.strokeStyle = '#3a2a18'; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        line(ctx, -6, 2, -6 + Math.cos(a) * 26, 2 + Math.sin(a) * 26, '#8a6a3a', 1.8);
      }
      disc(ctx, 28, 22, 9, 'rgba(0,0,0,0)');
      ctx.beginPath(); ctx.arc(28, 22, 9, 0, Math.PI * 2);
      ctx.lineWidth = 3.4; ctx.strokeStyle = '#3a2a18'; ctx.stroke();
      line(ctx, -6, -25, 24, 14, INK, 3.6);
      box(ctx, -16, -33, 20, 6, '#7a4a21', 3);
      break;
    }
    case 'candle-lamp': {
      line(ctx, 0, -32, 0, -12, INK, 3);
      for (const dx of [-22, 0, 22]) {
        line(ctx, 0, -12, dx, 2, '#8a5a1e', 3.4);
        box(ctx, dx - 4, -12, 8, 18, '#fff3d6', 2);
        ctx.beginPath();
        ctx.moveTo(dx, -24); ctx.quadraticCurveTo(dx + 5, -16, dx, -12);
        ctx.quadraticCurveTo(dx - 5, -16, dx, -24);
        ctx.fillStyle = '#ffb01e'; ctx.fill();
      }
      disc(ctx, 0, -10, 6, '#e8a91c');
      break;
    }
    case 'steam-kettle': {
      ctx.beginPath();
      ctx.moveTo(-22, 24); ctx.lineTo(-16, -8); ctx.lineTo(14, -8); ctx.lineTo(22, 24);
      ctx.closePath();
      ctx.fillStyle = '#b8433a'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      line(ctx, 16, 2, 32, -12, '#8a2f28', 7);
      ctx.beginPath(); ctx.arc(0, -12, 15, Math.PI, 0);
      ctx.lineWidth = 4.4; ctx.strokeStyle = INK; ctx.stroke();
      for (const dx of [26, 33]) {
        ctx.beginPath(); ctx.arc(dx, -22 - (dx - 26), 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
      }
      break;
    }
    default:
      disc(ctx, 0, 0, 18, '#ff2d95');
  }
  ctx.restore();
}

// Decoys: the same honest object, dressed by its own century.
export function drawDecoyObject(ctx, item, era, x, y, t = 0) {
  const past = era === 'past';
  ctx.save();
  ctx.translate(x, y);
  switch (item.kind) {
    case 'flag': {
      const wave = Math.sin(t * 3.2 + x * 0.04) * 3.4;
      line(ctx, -16, 28, -16, -30, INK, 4);
      ctx.beginPath();
      ctx.moveTo(-16, -30); ctx.quadraticCurveTo(4, -38 + wave, 28, -28 + wave);
      ctx.quadraticCurveTo(4, -20 + wave, -16, -14); ctx.closePath();
      ctx.fillStyle = past ? '#a33b32' : '#123a9e'; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      disc(ctx, 4, -26 + wave * 0.7, 6, past ? '#f2d492' : '#37e6ff');
      break;
    }
    case 'clock': {
      disc(ctx, 0, 0, 27, past ? '#f6ecd2' : '#101828');
      disc(ctx, 0, 0, 27, 'rgba(0,0,0,0)');
      const ha = past ? -1.2 : 2.4;
      const ma = past ? 0.6 : -2.2;
      line(ctx, 0, 0, Math.cos(ha) * 14, Math.sin(ha) * 14, past ? INK : '#37e6ff', 4.4);
      line(ctx, 0, 0, Math.cos(ma) * 20, Math.sin(ma) * 20, past ? INK : '#ff2d95', 3.2);
      disc(ctx, 0, 0, 3.6, '#e8a91c');
      label(ctx, past ? '1926' : '2026', 0, 36, past ? '#5d3c12' : '#9fdcff');
      break;
    }
    case 'poster': {
      box(ctx, -21, -30, 42, 60, past ? '#e8d9ae' : '#1b2a6e', 3);
      disc(ctx, 0, -12, 11, past ? '#a33b32' : '#ffd23e');
      label(ctx, past ? 'OPERA' : 'GIG!', 0, 8, past ? '#5d3c12' : '#ffffff');
      label(ctx, past ? 'TONITE' : 'LIVE', 0, 21, past ? '#5d3c12' : '#37e6ff');
      break;
    }
    case 'awning': {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(-33 + i * 11, -14); ctx.lineTo(-22 + i * 11, -14);
        ctx.lineTo(-18 + i * 11, 8); ctx.lineTo(-29 + i * 11, 8);
        ctx.closePath();
        ctx.fillStyle = i % 2
          ? (past ? '#f2e3c2' : '#ffffff')
          : (past ? '#7d8b5a' : '#ff2d95');
        ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
      }
      box(ctx, -26, 10, 52, 20, past ? '#6e5a3a' : '#232338', 3);
      label(ctx, past ? 'OPEN' : 'OPEN 24H', 0, 20);
      break;
    }
    case 'tree': {
      const sway = Math.sin(t * 1.4 + x * 0.03) * 1.8;
      line(ctx, 0, 30, sway * 0.4, -2, '#5d3c12', 7);
      const r = past ? 17 : 27;
      disc(ctx, -r * 0.55 + sway, -12, r * 0.72, past ? '#7d8b5a' : '#1e9e6a');
      disc(ctx, r * 0.55 + sway, -12, r * 0.72, past ? '#93a468' : '#27c47e');
      disc(ctx, sway, -26, r * 0.8, past ? '#86965e' : '#22b573');
      // Fruit in 1926, fairy lights in 2026 — same branch points.
      for (const [dx, dy] of [[-12, -18], [10, -22], [0, -8], [16, -10], [-16, -6]]) {
        disc(ctx, dx + sway, dy, 2.8, past ? '#c2504a' : '#ffd23e');
      }
      break;
    }
    case 'bunting': {
      ctx.beginPath(); ctx.moveTo(-36, -18);
      ctx.quadraticCurveTo(0, 4, 36, -18);
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      const cols = past
        ? ['#a33b32', '#e8d9ae', '#7d8b5a', '#d9a441', '#a33b32']
        : ['#ff2d95', '#37e6ff', '#ffd23e', '#7C4DFF', '#27c47e'];
      for (let i = 0; i < 5; i++) {
        const bx = -28 + i * 14;
        const by = -11 + Math.abs(i - 2) * -2.4;
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx + 12, by - 1); ctx.lineTo(bx + 6, by + 16);
        ctx.closePath();
        ctx.fillStyle = cols[i]; ctx.fill();
        ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      }
      break;
    }
    case 'curtains': {
      box(ctx, -24, -28, 48, 56, past ? '#3d4a52' : '#0e2a4a', 3);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 24, -28); ctx.lineTo(s * (past ? 6 : 15), -28);
        ctx.lineTo(s * (past ? 10 : 19), 28); ctx.lineTo(s * 24, 28);
        ctx.closePath();
        ctx.fillStyle = past ? '#b8a888' : '#ff8ac2'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      }
      line(ctx, 0, -28, 0, 28, INK, 2.4);
      break;
    }
    case 'signboard': {
      box(ctx, -34, -17, 68, 34, past ? '#4a3620' : '#101018', 4);
      label(ctx, past ? 'EST. 1899' : 'EST. 2026', 0, -4, past ? '#f2d492' : '#37e6ff');
      label(ctx, past ? 'FINE GOODS' : 'GOODS++', 0, 10, past ? '#f2d492' : '#ff2d95');
      break;
    }
    default:
      disc(ctx, 0, 0, 16, past ? '#a33b32' : '#37e6ff');
  }
  ctx.restore();
}
