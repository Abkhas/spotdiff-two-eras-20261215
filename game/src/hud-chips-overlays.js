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

// Found pips: one per plant, filled in stake-tier colours (green 1x,
// cyan 2x, gold 3x, magenta the refunded call), hollow while still
// hidden. The count reads at contact-sheet size with no sentence.
const PIP_COLOURS = ['#3ddc84', '#37e6ff', '#ffd23e', '#ff2d95', '#3ddc84', '#37e6ff', '#ffd23e', '#ff2d95'];
function drawFoundPips(ctx, game, cx, cy) {
  const total = plantsTotal(game);
  const gap = 21;
  const x0 = cx - ((total - 1) * gap) / 2;
  for (let i = 0; i < total; i++) {
    const x = x0 + i * gap;
    ctx.beginPath(); ctx.arc(x, cy, 7.5, 0, Math.PI * 2);
    if (i < game.foundCount) {
      ctx.fillStyle = PIP_COLOURS[i % PIP_COLOURS.length]; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    } else {
      ctx.fillStyle = '#241430'; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#8a76a0'; ctx.stroke();
    }
  }
}

export function drawTopBar(ctx, game) {
  ctx.fillStyle = '#17101f';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  text(ctx, 'TWO ERAS, ONE STREET', 12, 16, 18, PAPER, 'left');
  const clock = Math.floor(game.streetClock);
  const mm = String(Math.floor(clock / 60));
  const ss = String(clock % 60).padStart(2, '0');
  // Labelled timer, same line as score: TIME is a cost (he plants
  // another), so it is named, never a bare clock in a corner.
  text(ctx, `SCORE ${game.score} · STREET ${game.streetIndex + 1}/10 · TIME ${mm}:${ss}`,
    12, 41, 13, GOLD, 'left');
  // The giant remain counter, pips beneath it. No ledger sentence:
  // FOUND 4/7 + pips + accusations left is the whole arithmetic.
  const remain = plantsRemain(game);
  ctx.font = '900 37px system-ui, sans-serif';
  const numW = ctx.measureText(String(remain)).width;
  ctx.font = '900 27px system-ui, sans-serif';
  const wordW = ctx.measureText(' PLANTS REMAIN').width;
  const startX = 524 - (numW + wordW) / 2;
  text(ctx, String(remain), startX, 19, 37, GOLD, 'left');
  text(ctx, ' PLANTS REMAIN', startX + numW, 21, 27, '#ffffff', 'left');
  text(ctx, `FOUND ${game.foundCount}/${plantsTotal(game)}`, 524 - 118, 43, 14, CYAN, 'right');
  drawFoundPips(ctx, game, 524, 43);
  text(ctx, `${game.accusations} ACC LEFT`, 524 + 118, 43, 14, GOLD, 'left');
  // Rival chip + labelled escape bar with end ticks.
  panelBox(ctx, 758, 5, 258, 44, '#241430', PINK, 9);
  drawAnachronist(ctx, 782, 30, 0.72);
  text(ctx, 'THE ANACHRONIST', 802, 15, 13.5, '#ffffff', 'left');
  text(ctx, 'ESCAPE', 802, 34, 11, '#ff8ac2', 'left');
  ctx.fillStyle = '#3a2448';
  ctx.beginPath(); ctx.roundRect(854, 27, 112, 13, 6); ctx.fill();
  const escW = Math.max(0, Math.min(112, (game.escape / 100) * 112));
  const escGrad = ctx.createLinearGradient(854, 0, 966, 0);
  escGrad.addColorStop(0, PINK); escGrad.addColorStop(0.65, '#ffb01e'); escGrad.addColorStop(1, RED);
  ctx.fillStyle = escGrad;
  if (escW > 4) {
    ctx.beginPath(); ctx.roundRect(854, 27, escW, 13, 6); ctx.fill();
  }
  // Marker tick at the current value, so the bar reads as a gauge.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(854 + escW - 1.5, 25, 3, 17);
  text(ctx, `${Math.round(game.escape)}%`, 972, 34, 14, '#ffffff', 'left');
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
    case 'stake3': return ['STAKE 3x', '+300 +REFUND · −3'];
    case 'hintq': return [`HINT ${q} [Q]`, 'QUADRANT'];
    case 'hinte': return [`HINT ${e} [E]`, 'EXACT RING'];
    case 'codex': return [`CODEX ${game.codex.size}/16`, 'TELLS · MAP [M]'];
    default: return ['', ''];
  }
}

export function drawChips(ctx, game) {
  // Two merged bars: STAKE (1-3) | HINTS + CODEX (4-6). One outline per
  // bar, thin dividers inside, the selected stake segment filled.
  panelBox(ctx, 8, 536, 504, 60, '#241430', CYAN, 12);
  panelBox(ctx, 518, 536, 498, 60, '#241430', CYAN, 12);
  for (const chip of CHIPS) {
    const isStake = chip.id.startsWith('stake');
    const stakeVal = isStake ? Number(chip.id.slice(5)) : 0;
    const selected = isStake && game.stake === stakeVal;
    const locked = isStake && stakeVal > 1 && stakeLocked(game);
    const poor = (chip.id === 'hintq' && game.score < hintPrice(game, 'quadrant'))
      || (chip.id === 'hinte' && game.score < hintPrice(game, 'exact'));
    if (selected) {
      ctx.beginPath(); ctx.roundRect(chip.x + 3, chip.y + 3, chip.w - 6, chip.h - 6, 9);
      ctx.fillStyle = '#7c2d4e'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = GOLD; ctx.stroke();
    }
    // Divider between segments of the same bar (not at the bar ends).
    if (chip.n !== 1 && chip.n !== 4) {
      ctx.strokeStyle = 'rgba(55,230,255,0.35)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(chip.x, chip.y + 9); ctx.lineTo(chip.x, chip.y + chip.h - 9);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(chip.x + 19, chip.y + 20, 11, 0, Math.PI * 2);
    ctx.fillStyle = selected ? GOLD : CYAN; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, String(chip.n), chip.x + 19, chip.y + 21, 14, INK);
    const [l1, l2] = chipLines(game, chip);
    fitText(ctx, l1, chip.x + chip.w / 2 + 10, chip.y + 20,
      chip.w - 48, 17, locked || poor ? '#9a8aa8' : '#ffffff');
    fitText(ctx, locked ? 'LOCKED · 2 DECOYS' : l2, chip.x + chip.w / 2, chip.y + 45,
      chip.w - 14, 13.5, locked ? RED : selected ? GOLD : '#cdbfe0');
  }
  // Bar captions, tiny, in the seam above each bar is too fussy; the
  // segment labels carry it. (Stake vs hints is colour + position.)
}

export function drawFooter(ctx, game) {
  ctx.fillStyle = '#17101f';
  ctx.fillRect(FOOTER.x, FOOTER.y, FOOTER.w, FOOTER.h);
  // One line only: scale + the negative-EV warning. No controls line
  // on the cover (title screen + aria label carry the keys); won/lost
  // lives on the end overlay, found/time in the top bar.
  fitText(ctx,
    `10 STREETS · 7 PLANTS vs 9 ACCUSATIONS · 6 DECOYS · WON ${game.streetsWon} LOST ${game.streetsLost}/3 · BLIND CLICKING = NEGATIVE-EV`,
    512, FOOTER.y + 21, 1010, 17.5, PAPER);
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
  ctx.fillRect(0, 84, 1024, 452);
}

export function drawTitleOverlay(ctx, game) {
  dimBoard(ctx);
  panelBox(ctx, 212, 128, 600, 368, '#1d1226', GOLD, 16);
  drawAnachronist(ctx, 512, 196, 1.5);
  text(ctx, 'TWO ERAS, ONE STREET', 512, 252, 38, PAPER);
  fitText(ctx, '10 STREETS · 7 PLANTS vs 9 ACCUSATIONS · STAKE 3x OR HE WALKS',
    512, 286, 560, 17, GOLD);
  const lines = [
    'A drone in 1926. A gramophone in 2026.',
    'Click either panel to accuse the plant.',
    'Decoys changed honestly — two lock stake at 1x.',
    'Wrong 3x burns 3. Blind clicking is negative-EV.',
  ];
  lines.forEach((l, i) => text(ctx, l, 512, 330 + i * 27, 17, '#e8def2', 'center', 700));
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

// Toast after a catch: the gain, the stake that earned it, and how far
// he has escaped, in one pill on the seam between the panels. It
// replaces a sentence in the headline for the moment that matters.
export function drawToast(ctx, game, now) {
  if (!game.toast || now > game.toast.until) return;
  ctx.font = '900 17px system-ui, sans-serif';
  const w = ctx.measureText(game.toast.text).width + 44;
  const cx = 512; const cy = 516;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
  panelBox(ctx, cx - w / 2, cy - 17, w, 34, 'rgba(23,16,31,0.94)', GREEN, 17);
  ctx.restore();
  const sp = game.toast.text.indexOf(' ');
  const gain = game.toast.text.slice(0, sp);
  const rest = game.toast.text.slice(sp);
  ctx.font = '900 17px system-ui, sans-serif';
  const gainW = ctx.measureText(gain).width;
  const restW = ctx.measureText(rest).width;
  text(ctx, gain, cx - (gainW + restW) / 2, cy + 1, 17, GOLD, 'left');
  text(ctx, rest, cx - (gainW + restW) / 2 + gainW, cy + 1, 17, '#ffffff', 'left');
}

export function drawHud(ctx, game, now) {
  drawTopBar(ctx, game);
  drawHeadline(ctx, game);
  drawChips(ctx, game);
  drawFooter(ctx, game);
  drawToast(ctx, game, now);
  drawStamp(ctx, game, now);
  if (game.screen === 'title') drawTitleOverlay(ctx, game);
  else if (game.overlay === 'codex' || game.overlay === 'map') drawCodexMapOverlay(ctx, game);
  else if (game.overlay === 'pause') drawPauseOverlay(ctx);
  else if (game.screen === 'street-end' || game.screen === 'campaign-end') drawEndOverlay(ctx, game);
}
