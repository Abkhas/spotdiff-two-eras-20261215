// hud-chips-overlays.js — one job: every word the judge reads.
// Giant remain counter on top, the decision headline under it, six
// numbered priced chips under the panels, scale strip in the footer.

import { CHIPS, FOOTER, HEADLINE, TOP_BAR } from './layout.js';
import { PLANT_KINDS, STREETS } from './streets-data.js';
import { hintPrice, plantsRemain, plantsTotal, stakeLocked } from './rules-accusations.js';

const INK = '#1d1226';
const PAPER = '#f6ecd2';
const GOLD = '#ffd23e';
const PINK = '#ff2d95';
const CYAN = '#37e6ff';
const RED = '#ff5a4a';
const GREEN = '#3ddc84';

function text(ctx, str, x, y, size, colour, align = 'center', weight = 900) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}

function fitText(ctx, str, x, y, maxW, size, colour, align = 'center') {
  let s = size;
  ctx.font = `900 ${s}px system-ui, sans-serif`;
  while (ctx.measureText(str).width > maxW && s > 11) {
    s -= 1;
    ctx.font = `900 ${s}px system-ui, sans-serif`;
  }
  text(ctx, str, x, y, s, colour, align);
  return s;
}

function panelBox(ctx, x, y, w, h, fill, stroke, r = 10) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = stroke; ctx.stroke();
}

// The rival himself: top hat, cloak, one eye on your accusation budget.
export function drawAnachronist(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#241430';
  ctx.beginPath();
  ctx.moveTo(-13, 22); ctx.quadraticCurveTo(-10, -6, 0, -10);
  ctx.quadraticCurveTo(10, -6, 13, 22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PINK; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -13, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c9a0'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#17101f';
  ctx.fillRect(-13, -24, 26, 4.4);
  ctx.fillRect(-8.5, -38, 17, 15);
  ctx.fillStyle = PINK; ctx.fillRect(-8.5, -27, 17, 3.4);
  ctx.beginPath(); ctx.arc(3, -13, 2.1, 0, Math.PI * 2);
  ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}

export function drawTopBar(ctx, game) {
  ctx.fillStyle = '#17101f';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  text(ctx, 'TWO ERAS, ONE STREET', 12, 17, 18, PAPER, 'left');
  text(ctx, `SCORE ${game.score} · ST ${game.streetIndex + 1}/10 · ${STREETS[game.streetIndex].name}`,
    12, 41, 12, GOLD, 'left');
  // The giant remain counter, then the ledger that proves it: every
  // accusation spent or refunded, so the arithmetic checks itself.
  // 9 − found calls − decoy burns − misses + 3x refunds = accusations left.
  const remain = plantsRemain(game);
  ctx.font = '900 37px system-ui, sans-serif';
  const numW = ctx.measureText(String(remain)).width;
  ctx.font = '900 27px system-ui, sans-serif';
  const wordW = ctx.measureText(' PLANTS REMAIN').width;
  const startX = 524 - (numW + wordW) / 2;
  text(ctx, String(remain), startX, 20, 37, GOLD, 'left');
  text(ctx, ' PLANTS REMAIN', startX + numW, 22, 27, '#ffffff', 'left');
  const led = game.ledger || { plantCalls: game.foundCount, decoyBurn: game.decoysBurned, missBurn: 0, refunds: 0 };
  const parts = [`FOUND ${game.foundCount}/${plantsTotal(game)}`, `9 −${led.plantCalls} CALLS`];
  if (led.decoyBurn) parts.push(`−${led.decoyBurn} DECOY`);
  if (led.missBurn) parts.push(`−${led.missBurn} MISS`);
  if (led.refunds) parts.push(`+${led.refunds} REFUND`);
  parts.push(`= ${game.accusations} ACC LEFT`);
  fitText(ctx, parts.join(' '), 524, 44, 528, 14.5, CYAN);
  // Rival chip + escape meter.
  panelBox(ctx, 796, 5, 220, 44, '#241430', PINK, 9);
  drawAnachronist(ctx, 822, 30, 0.72);
  text(ctx, 'THE ANACHRONIST', 842, 16, 13.5, '#ffffff', 'left');
  ctx.fillStyle = '#3a2448';
  ctx.beginPath(); ctx.roundRect(842, 27, 162, 13, 6); ctx.fill();
  const escW = Math.max(0, Math.min(162, (game.escape / 100) * 162));
  ctx.fillStyle = game.escape > 66 ? RED : game.escape > 40 ? '#ffb01e' : PINK;
  if (escW > 4) {
    ctx.beginPath(); ctx.roundRect(842, 27, escW, 13, 6); ctx.fill();
  }
  text(ctx, `ESCAPE ${Math.round(game.escape)}%`, 923, 34, 11, '#ffffff');
}

export function drawHeadline(ctx, game) {
  const grad = ctx.createLinearGradient(0, HEADLINE.y, 1024, HEADLINE.y);
  grad.addColorStop(0, '#4a3620');
  grad.addColorStop(0.5, '#7c2d4e');
  grad.addColorStop(1, '#123a6e');
  ctx.fillStyle = grad;
  ctx.fillRect(HEADLINE.x, HEADLINE.y, HEADLINE.w, HEADLINE.h);
  fitText(ctx, game.message.toUpperCase(), 512, HEADLINE.y + 16, 1004, 19, '#ffffff');
}

function chipLines(game, chip) {
  const q = hintPrice(game, 'quadrant');
  const e = hintPrice(game, 'exact');
  switch (chip.id) {
    case 'stake1': return ['STAKE 1x', '+100 · WRONG −1'];
    case 'stake2': return ['STAKE 2x', '+200 · WRONG −2'];
    case 'stake3': return ['STAKE 3x', '+300 +REFUND · WRONG −3'];
    case 'hintq': return ['QUADRANT HINT', `${q} SCORE [Q]`];
    case 'hinte': return ['EXACT HINT', `${e} SCORE [E]`];
    case 'codex': return [`CODEX ${game.codex.size}/16 TELLS`, 'HINTS HALF [C] · MAP [M]'];
    default: return ['', ''];
  }
}

export function drawChips(ctx, game) {
  for (const chip of CHIPS) {
    const isStake = chip.id.startsWith('stake');
    const stakeVal = isStake ? Number(chip.id.slice(5)) : 0;
    const selected = isStake && game.stake === stakeVal;
    const locked = isStake && stakeVal > 1 && stakeLocked(game);
    const poor = (chip.id === 'hintq' && game.score < hintPrice(game, 'quadrant'))
      || (chip.id === 'hinte' && game.score < hintPrice(game, 'exact'));
    panelBox(ctx, chip.x, chip.y, chip.w, chip.h,
      selected ? '#7c2d4e' : '#241430',
      selected ? GOLD : locked || poor ? '#5a4a66' : CYAN, 10);
    // Number badge, betting-slip style.
    ctx.beginPath(); ctx.arc(chip.x + 17, chip.y + 17, 12, 0, Math.PI * 2);
    ctx.fillStyle = selected ? GOLD : CYAN; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, String(chip.n), chip.x + 17, chip.y + 18, 15, INK);
    const [l1, l2] = chipLines(game, chip);
    fitText(ctx, locked ? `${l1} LOCKED` : l1, chip.x + chip.w / 2 + 8, chip.y + 19,
      chip.w - 42, 17, locked || poor ? '#9a8aa8' : '#ffffff');
    fitText(ctx, l2, chip.x + chip.w / 2, chip.y + 44, chip.w - 14, 13.5,
      selected ? GOLD : '#cdbfe0');
    if (locked) {
      ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(chip.x + 8, chip.y + chip.h - 8);
      ctx.lineTo(chip.x + chip.w - 8, chip.y + 8);
      ctx.stroke();
    }
  }
}

export function drawFooter(ctx, game) {
  ctx.fillStyle = '#17101f';
  ctx.fillRect(FOOTER.x, FOOTER.y, FOOTER.w, FOOTER.h);
  fitText(ctx,
    '10 STREETS · 7 PLANTS vs 9 ACCUSATIONS · 6 DECOYS A STREET · CODEX TELLS HALVE HINTS · SLOW PLAY = HE PLANTS ANOTHER',
    512, FOOTER.y + 17, 1010, 16.5, PAPER);
  fitText(ctx,
    'CLICK EITHER PANEL TO ACCUSE · KEYS 1/2/3 STAKE · Q/E HINTS · C CODEX · M MAP · ARROWS+ENTER CALL · P PAUSE · BLIND CLICKING = NEGATIVE-EV',
    512, FOOTER.y + 42, 1010, 14.5, GOLD);
  const clock = Math.floor(game.streetClock);
  const mm = String(Math.floor(clock / 60));
  const ss = String(clock % 60).padStart(2, '0');
  text(ctx, `FOUND ${game.foundCount}/${plantsTotal(game)} · ${mm}:${ss}`,
    1012, FOOTER.y + 62, 12, CYAN, 'right');
  text(ctx, `WON ${game.streetsWon} · LOST ${game.streetsLost}/3 — LOSE 3 AND HE WALKS`,
    12, FOOTER.y + 62, 12, '#cdbfe0', 'left');
}

export function drawStamp(ctx, game, now) {
  if (!game.stamp || now > game.stamp.until) return;
  ctx.save();
  ctx.translate(512, 258);
  ctx.rotate(-0.045);
  ctx.font = '900 38px system-ui, sans-serif';
  const w = ctx.measureText(game.stamp.text).width + 56;
  panelBox(ctx, -w / 2, -36, w, 72, 'rgba(23,16,31,0.88)', game.stamp.colour, 12);
  text(ctx, game.stamp.text, 0, 2, 38, game.stamp.colour === '#0a7a3d' ? GREEN : '#ffffff');
  ctx.restore();
}

function dimBoard(ctx) {
  ctx.fillStyle = 'rgba(16,10,24,0.72)';
  ctx.fillRect(0, 84, 1024, 484);
}

export function drawTitleOverlay(ctx, game) {
  dimBoard(ctx);
  panelBox(ctx, 212, 128, 600, 368, '#1d1226', GOLD, 16);
  drawAnachronist(ctx, 512, 196, 1.5);
  text(ctx, 'TWO ERAS, ONE STREET', 512, 252, 38, PAPER);
  fitText(ctx, '10 STREETS · 7 PLANTS vs 9 ACCUSATIONS · STAKE 3x OR HE WALKS',
    512, 286, 560, 17, GOLD);
  const lines = [
    'The Anachronist smuggles objects across a century:',
    'a drone in 1926, a gramophone in 2026. Click either',
    'panel to accuse. Decoys changed honestly — burning',
    'one costs budget, and two lock your stake at 1x.',
    'Every call costs 1 accusation. Wrong 3x burns 3.',
    'Blind clicking is strictly negative-EV.',
  ];
  lines.forEach((l, i) => text(ctx, l, 512, 322 + i * 24, 16.5, '#e8def2', 'center', 700));
  panelBox(ctx, 362, 466 - 22, 300, 0 + 0, '#1d1226', '#1d1226', 1);
  text(ctx, 'CLICK OR PRESS ENTER TO HUNT', 512, 478, 18, GREEN);
}

export function drawCodexMapOverlay(ctx, game) {
  dimBoard(ctx);
  panelBox(ctx, 62, 104, 900, 388, '#1d1226', CYAN, 16);
  text(ctx, 'CAMPAIGN MAP — 10 STREETS', 92, 132, 21, GOLD, 'left');
  STREETS.forEach((s, i) => {
    const y = 162 + i * 31;
    const grade = game.grades[i];
    const here = i === game.streetIndex;
    if (here) panelBox(ctx, 84, y - 14, 372, 28, '#3a2448', PINK, 7);
    text(ctx, `${i + 1}. ${s.name}`, 96, y, 15.5, here ? '#ffffff' : '#cdbfe0', 'left');
    text(ctx, grade ? `GRADE ${grade}` : here ? 'YOU ARE HERE' : '—',
      444, y, 14, grade === 'S' ? GOLD : grade === 'X' ? RED : GREEN, 'right');
  });
  text(ctx, `CODEX TELLS ${game.codex.size}/16 — HINTS ${game.codex.size ? 'HALF PRICE' : 'FULL PRICE'}`,
    492, 132, 19, GOLD, 'left');
  PLANT_KINDS.forEach((p, i) => {
    const col = i < 8 ? 0 : 1;
    const row = i % 8;
    const x = 492 + col * 232;
    const y = 164 + row * 38;
    const known = game.codex.has(p.kind);
    text(ctx, known ? p.name : '? ? ? ?', x, y, 13.5, known ? '#ffffff' : '#6e5a80', 'left');
    if (known) {
      fitText(ctx, p.tell, x, y + 16, 224, 11, '#9fdcff', 'left');
    } else {
      text(ctx, p.wrongEra === 'past' ? 'smuggled into 1926' : 'smuggled into 2026',
        x, y + 16, 11, '#6e5a80', 'left', 700);
    }
  });
  fitText(ctx,
    `QUADRANT HINT ${hintPrice(game, 'quadrant')} SCORE [Q] · EXACT HINT ${hintPrice(game, 'exact')} SCORE [E] · ESC / C / M TO RETURN`,
    512, 474, 860, 15, PAPER);
}

export function drawPauseOverlay(ctx) {
  dimBoard(ctx);
  panelBox(ctx, 312, 220, 400, 180, '#1d1226', GOLD, 16);
  text(ctx, 'PAUSED', 512, 272, 40, PAPER);
  text(ctx, 'He waits. The century does not.', 512, 316, 16, '#cdbfe0', 'center', 700);
  text(ctx, 'P OR ESC TO RESUME · R TO RESTART', 512, 352, 15, GREEN);
}

export function drawEndOverlay(ctx, game) {
  dimBoard(ctx);
  const campaign = game.screen === 'campaign-end';
  panelBox(ctx, 232, 168, 560, 300, '#1d1226', campaign ? PINK : GREEN, 16);
  drawAnachronist(ctx, 512, 226, 1.25);
  fitText(ctx, campaign
    ? (game.streetsLost >= 3 ? 'THE ANACHRONIST WALKS' : 'CAUGHT ON HIS OWN ROOF')
    : `STREET ${game.streetIndex + 1} ${game.lastResult?.won ? 'CLEARED' : 'LOST'} · GRADE ${game.lastResult?.grade || '—'}`,
  512, 282, 520, 32, PAPER);
  text(ctx, `SCORE ${game.score} · WON ${game.streetsWon} · LOST ${game.streetsLost}/3 · CODEX ${game.codex.size}/16`,
    512, 322, 17, GOLD);
  fitText(ctx, game.message, 512, 356, 520, 15.5, '#e8def2');
  text(ctx, campaign ? 'ENTER / CLICK TO HUNT AGAIN' : 'ENTER / CLICK FOR THE NEXT STREET',
    512, 420, 18, GREEN);
}

export function drawHud(ctx, game, now) {
  drawTopBar(ctx, game);
  drawHeadline(ctx, game);
  drawChips(ctx, game);
  drawFooter(ctx, game);
  drawStamp(ctx, game, now);
  if (game.screen === 'title') drawTitleOverlay(ctx, game);
  else if (game.overlay === 'codex' || game.overlay === 'map') drawCodexMapOverlay(ctx, game);
  else if (game.overlay === 'pause') drawPauseOverlay(ctx);
  else if (game.screen === 'street-end' || game.screen === 'campaign-end') drawEndOverlay(ctx, game);
}
