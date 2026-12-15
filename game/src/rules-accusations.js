// rules-accusations.js — one job: the priced accusation economy.
// Every call costs 1 accusation from a budget of 9 for 7 plants.
// Stake 1x/2x/3x before the call: a correct 3x triples the score and
// refunds 1 accusation; a wrong call burns `stake` accusations, so a
// wrong 3x burns 3. Two decoys burned locks the stake at 1x.
// Blind clicking is therefore strictly negative-EV, and the cover says so.

import {
  ACCUSATIONS_PER_STREET, PLANTS_PER_STREET, PLANT_ANOTHER_EVERY_SEC,
  STREETS, buildStreetLayout,
} from './streets-data.js';

export const HINT_QUADRANT_PRICE = 40;
export const HINT_EXACT_PRICE = 150;
export const SCORE_PER_PLANT = 100;

export function createCampaign() {
  return {
    screen: 'title', // title | play | street-end | campaign-end
    overlay: null, // null | codex | map | pause
    streetIndex: 0,
    layout: buildStreetLayout(0),
    accusations: ACCUSATIONS_PER_STREET,
    stake: 1,
    decoysBurned: 0,
    // The accusation ledger the top bar prints: 9 − plantCalls
    // − decoyBurn − missBurn + refunds always equals accusations left.
    ledger: { plantCalls: 0, decoyBurn: 0, missBurn: 0, refunds: 0 },
    fx: [], // sparkle bursts { era, nx, ny, t0 } where plants were caught
    foundCount: 0,
    plantedExtra: 0,
    score: 0,
    escape: 12, // percent; 100 = the Anachronist walks
    streetsWon: 0,
    streetsLost: 0,
    grades: [], // per street: S/A/B/C or X for lost
    codex: new Set(), // plant kinds caught; their tells discount hints
    hint: null,
    message: 'Click either panel to accuse an era-wrong plant.',
    stamp: null, // big centre stamp { text, colour, until }
    toast: null, // catch toast { text, until } on the panel seam
    cursor: { era: 'past', nx: 50, ny: 50, visible: false },
    streetClock: 0,
    nextPlantAt: PLANT_ANOTHER_EVERY_SEC,
    demoFrozen: false,
    lastResult: null,
  };
}

export function plantsTotal(game) {
  return PLANTS_PER_STREET + game.plantedExtra;
}

export function plantsRemain(game) {
  return plantsTotal(game) - game.foundCount;
}

export function stakeLocked(game) {
  return game.decoysBurned >= 2;
}

export function hintPrice(game, kind) {
  const base = kind === 'quadrant' ? HINT_QUADRANT_PRICE : HINT_EXACT_PRICE;
  // A codex tell you have earned halves the price: knowledge is currency.
  return game.codex.size > 0 ? Math.ceil(base / 2) : base;
}

export function startStreet(game, index) {
  game.streetIndex = index;
  game.layout = buildStreetLayout(index);
  game.accusations = ACCUSATIONS_PER_STREET;
  game.stake = 1;
  game.decoysBurned = 0;
  game.ledger = { plantCalls: 0, decoyBurn: 0, missBurn: 0, refunds: 0 };
  game.fx = [];
  game.foundCount = 0;
  game.plantedExtra = 0;
  game.hint = null;
  game.stamp = null;
  game.toast = null;
  game.streetClock = 0;
  game.nextPlantAt = PLANT_ANOTHER_EVERY_SEC;
  game.screen = 'play';
  game.overlay = null;
  game.message = `${STREETS[index].name}: 7 plants, 9 accusations. Stake before you call.`;
  return game;
}

export function setStake(game, stake) {
  if (stakeLocked(game) && stake > 1) {
    game.message = 'STAKE LOCKED 1x — two decoys burned. He is watching your hands.';
    return false;
  }
  game.stake = stake;
  game.message = stake === 3
    ? 'STAKE 3x SET — correct: +300 and 1 accusation refunded. Wrong: burns 3.'
    : stake === 2
      ? 'STAKE 2x SET — correct: +200. Wrong: burns 2 accusations.'
      : 'STAKE 1x SET — correct: +100. Wrong: burns 1 accusation.';
  return true;
}

// Nearest un-found item (plant or decoy) to a panel-percent point.
export function itemNear(game, nx, ny) {
  let best = null;
  let bestDist = 8.5; // percent units; generous but never two items at once
  for (const item of game.layout.items) {
    if (item.type === 'plant' && item.found) continue;
    if (item.type === 'decoy' && item.burned) continue;
    const d = Math.hypot(item.slot.nx - nx, (item.slot.ny - ny) * 1.22);
    if (d < bestDist) { bestDist = d; best = item; }
  }
  return best;
}

function gradeStreet(game) {
  if (plantsRemain(game) > 0) return 'X';
  const spare = game.accusations;
  if (spare >= 3 && game.decoysBurned === 0) return 'S';
  if (spare >= 2) return 'A';
  if (spare >= 1) return 'B';
  return 'C';
}

function finishStreet(game, won, now) {
  const grade = gradeStreet(game);
  game.grades[game.streetIndex] = grade;
  if (won) {
    game.streetsWon += 1;
    const bonus = { S: 300, A: 200, B: 120, C: 60 }[grade] || 0;
    game.score += bonus;
    game.escape = Math.max(0, game.escape - 8);
    game.message = `STREET CLEARED — grade ${grade}, +${bonus} bonus. He slips to the next street.`;
    game.stamp = { text: `STREET CLEARED · ${grade}`, colour: '#0a7a3d', until: now + 2.6 };
  } else {
    game.streetsLost += 1;
    game.escape = Math.min(100, game.escape + 34);
    game.message = `OUT OF ACCUSATIONS — ${plantsRemain(game)} plants still hidden. Escape meter jumps.`;
    game.stamp = { text: 'HE SLIPS AWAY', colour: '#c2261b', until: now + 2.6 };
  }
  game.lastResult = { won, grade };
  if (game.streetsLost >= 3 || game.escape >= 100) {
    game.screen = 'campaign-end';
    game.message = 'THE ANACHRONIST WALKS — three streets lost. He takes the century with him.';
  } else if (game.streetIndex >= STREETS.length - 1) {
    game.screen = 'campaign-end';
    game.message = game.streetsWon >= 8
      ? 'CAUGHT ON HIS OWN ROOF — the Anachronist is out of centuries.'
      : 'THE ROOF IS EMPTY — he was never only on one street.';
  } else {
    game.screen = 'street-end';
  }
}

// The one verb of the game. Returns an event name for sound + stamps.
export function accuse(game, era, nx, ny, now) {
  if (game.screen !== 'play' || game.overlay) return 'ignored';
  if (game.accusations <= 0) return 'ignored';
  const item = itemNear(game, nx, ny);
  game.hint = null;
  if (item && item.type === 'plant') {
    item.found = true;
    game.foundCount += 1;
    item.foundOrder = game.foundCount;
    game.codex.add(item.kind);
    const gained = SCORE_PER_PLANT * game.stake;
    game.score += gained;
    game.accusations -= 1;
    game.ledger.plantCalls += 1;
    game.fx.push({ era, nx: item.slot.nx, ny: item.slot.ny, t0: now });
    let refund = '';
    if (game.stake === 3) {
      game.accusations += 1;
      game.ledger.refunds += 1;
      refund = ' 3x REFUND: +1 accusation.';
    }
    game.message = `PLANT ${game.foundCount}/${plantsTotal(game)} — ${item.name} (+${gained}).${refund} ${plantsRemain(game)} remain.`;
    // Toast, not a centre stamp: gain + stake + his escape, one pill.
    game.toast = {
      text: `+${gained} STAKE ${game.stake}x — ANACHRONIST ${Math.round(game.escape)}% ESCAPED`,
      until: now + 2.4,
    };
    if (plantsRemain(game) === 0) { finishStreet(game, true, now); return 'street-won'; }
    if (game.accusations <= 0) { finishStreet(game, false, now); return 'street-lost'; }
    return 'plant';
  }
  // Wrong call: a decoy, or honest empty air. Burns `stake` accusations.
  const burned = game.stake;
  game.accusations -= burned;
  if (item && item.type === 'decoy') {
    item.burned = true;
    item.burnCost = burned;
    game.ledger.decoyBurn += burned;
    game.decoysBurned += 1;
    game.escape = Math.min(100, game.escape + 4);
    game.message = `DECOY BURNED — ${item.name}. ${item.why} Burned ${burned} accusation${burned > 1 ? 's' : ''}.`;
    game.stamp = { text: 'DECOY BURNED', colour: '#c2261b', until: now + 1.8 };
    if (stakeLocked(game)) game.stake = 1;
    if (game.accusations <= 0 && plantsRemain(game) > 0) {
      finishStreet(game, false, now); return 'street-lost';
    }
    return 'decoy';
  }
  game.ledger.missBurn += burned;
  game.escape = Math.min(100, game.escape + 3);
  game.message = `EMPTY AIR — no plant there. Burned ${burned} accusation${burned > 1 ? 's' : ''}. Blind calls are negative-EV.`;
  game.stamp = { text: `MISS −${burned}`, colour: '#c2261b', until: now + 1.4 };
  if (game.accusations <= 0 && plantsRemain(game) > 0) {
    finishStreet(game, false, now); return 'street-lost';
  }
  return 'miss';
}

export function buyHint(game, kind) {
  if (game.screen !== 'play' || game.overlay) return 'ignored';
  const price = hintPrice(game, kind);
  if (game.score < price) {
    game.message = `HINT COSTS ${price} SCORE — you hold ${game.score}. Catch a plant first.`;
    return 'poor';
  }
  const hidden = game.layout.items.filter((i) => i.type === 'plant' && !i.found);
  if (!hidden.length) return 'ignored';
  const target = hidden[0];
  game.score -= price;
  if (kind === 'quadrant') {
    game.hint = {
      kind, era: target.wrongEra, price,
      qx: target.slot.nx >= 50 ? 1 : 0,
      qy: target.slot.ny >= 50 ? 1 : 0,
    };
    game.message = `QUADRANT HINT −${price}: a plant hides in the lit quarter of the ${target.wrongEra === 'past' ? '1926' : '2026'} panel.`;
  } else {
    game.hint = { kind, era: target.wrongEra, price, nx: target.slot.nx, ny: target.slot.ny };
    game.message = `EXACT HINT −${price}: the ring is a plant. Stake 3x and call it.`;
  }
  return 'hint';
}

// Slow play is punished in the open: every 75 seconds he plants another.
export function tickStreetClock(game, dt, now) {
  if (game.screen !== 'play' || game.overlay || game.demoFrozen) return null;
  game.streetClock += dt;
  game.escape = Math.min(100, game.escape + dt * 0.055);
  if (game.streetClock >= game.nextPlantAt && game.plantedExtra < 3) {
    game.nextPlantAt += PLANT_ANOTHER_EVERY_SEC;
    const spare = game.layout.sparePlants[game.plantedExtra];
    if (spare && !game.layout.items.some(
      (i) => i.slot.id === spare.slot.id && i.type === 'plant' && !i.found,
    )) {
      game.layout.items.push(spare);
      game.plantedExtra += 1;
      game.message = `HE PLANTED ANOTHER — now ${plantsTotal(game)} plants, ${plantsRemain(game)} remain. Hurry.`;
      game.stamp = { text: 'HE PLANTED ANOTHER!', colour: '#7c2d8e', until: now + 2.2 };
      return 'planted-another';
    }
  }
  return null;
}

export function nextStreet(game) {
  if (game.screen === 'street-end') startStreet(game, game.streetIndex + 1);
}

export function restartCampaign(game) {
  const fresh = createCampaign();
  Object.assign(game, fresh);
  startStreet(game, 0);
  return game;
}
