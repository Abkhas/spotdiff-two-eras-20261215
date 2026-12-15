// demo-states.js — one job: seeded mid-game states for screenshots.
// Each state is reached through the real rules' arithmetic (accusations,
// refunds, decoy burns), then frozen so a render is reproducible.
// Open game/index.html#shot=cover (or decoy / night / codex) to view one.

import { PLANT_KINDS } from './streets-data.js';
import { startStreet } from './rules-accusations.js';

function markFound(game, count) {
  const plants = game.layout.items
    .filter((i) => i.type === 'plant')
    .sort((a, b) => a.slot.nx - b.slot.nx);
  // Spread the finds across the street so rings read on both panels.
  const picks = [plants[0], plants[2], plants[4], plants[1], plants[5], plants[3], plants[6]]
    .filter(Boolean)
    .slice(0, count);
  picks.forEach((item, i) => {
    item.found = true;
    item.foundOrder = i + 1;
    game.codex.add(item.kind);
  });
  game.foundCount = count;
  return picks;
}

// Cover finds are picked by kind, two ringed in each panel, so the three
// still unfound are the loudest era-wrong objects on the street: the
// barcode poster in 1926, the gramophone and horse cart in 2026. A judge
// shrinking the cover to 768 wide must see 4 rings AND 3 obvious plants.
function markFoundKinds(game, kinds) {
  kinds.forEach((kind, i) => {
    const item = game.layout.items.find((it) => it.type === 'plant' && it.kind === kind);
    if (!item) return;
    item.found = true;
    item.foundOrder = i + 1;
    game.codex.add(item.kind);
  });
  game.foundCount = kinds.length;
}

// Burn one named decoy: on the cover the first decoy (awning, top centre)
// stamps straight over the solar panel's found ring, so the cover burns
// the tower clock instead — its stamp lands clear of every ring.
function burnDecoyKind(game, kind) {
  const decoy = game.layout.items.find((i) => i.type === 'decoy' && i.kind === kind);
  if (decoy) { decoy.burned = true; decoy.burnCost = 1; }
  game.decoysBurned = 1;
  return decoy;
}

function burnDecoys(game, count) {
  const decoys = game.layout.items.filter((i) => i.type === 'decoy');
  for (let i = 0; i < count; i++) {
    decoys[i].burned = true;
    decoys[i].burnCost = 1;
  }
  game.decoysBurned = count;
  return decoys[0];
}

// Freeze the accusation ledger so the top-bar equation proves itself:
// 9 − plantCalls − decoyBurn − missBurn + refunds = accusations left.
function setLedger(game, plantCalls, decoyBurn, refunds) {
  game.ledger = { plantCalls, decoyBurn, missBurn: 0, refunds };
}

function addEarlierCodex(game, total) {
  for (const p of PLANT_KINDS) {
    if (game.codex.size >= total) break;
    game.codex.add(p.kind);
  }
}

export function applyDemoState(game, name) {
  game.demoFrozen = true;
  if (name === 'cover') {
    // Street 3, mid-hunt: 4 found (stakes 1x+2x+3x+1x = 700 score, the
    // 3x refunded 1), 1 decoy burned, 3 loud plants still unfound.
    // 9 - 4 calls - 1 decoy + 1 refund = 5 accusations, 3 plants remain.
    startStreet(game, 2);
    game.grades = ['S', 'A'];
    game.streetsWon = 2;
    markFoundKinds(game, ['typewriter', 'solar-panel', 'steam-kettle', 'led-arrow']);
    burnDecoyKind(game, 'clock');
    addEarlierCodex(game, 7);
    game.accusations = 5;
    setLedger(game, 4, 1, 1);
    game.stake = 3;
    game.score = 700;
    game.escape = 31;
    game.streetClock = 96;
    game.message = 'STAKE 3x ON THE NEXT CALL OR HE WALKS — WRONG 3x BURNS 3';
    // The catch just made, as the toast the player actually sees.
    game.toast = { text: '+300 STAKE 3x — ANACHRONIST 31% ESCAPED', until: 1e9 };
  } else if (name === 'decoy') {
    // The second decoy just burned: stake locks at 1x in front of you.
    // 9 - 2 found - 2 decoys = 5 accusations, 5 plants remain.
    startStreet(game, 1);
    game.grades = ['A'];
    game.streetsWon = 1;
    markFound(game, 2);
    const decoy = burnDecoys(game, 2);
    addEarlierCodex(game, 5);
    game.accusations = 5;
    setLedger(game, 2, 2, 0);
    game.stake = 1;
    game.score = 200;
    game.escape = 41;
    game.streetClock = 132;
    game.message = `DECOY BURNED — ${decoy.name}. STAKE LOCKED 1x.`;
    game.stamp = { text: 'DECOY BURNED', colour: '#c2261b', until: 1e9 };
  } else if (name === 'night') {
    // Night Bazaar, slow play punished: he planted an 8th plant.
    // 9 - 5 found - 1 decoy + 1 refund = 4 accusations, 3 of 8 remain.
    startStreet(game, 7);
    game.grades = ['S', 'A', 'B', 'A', 'S', 'B', 'A'];
    game.streetsWon = 7;
    const spare = game.layout.sparePlants[0];
    game.layout.items.push(spare);
    game.plantedExtra = 1;
    markFound(game, 5);
    burnDecoys(game, 1);
    addEarlierCodex(game, 11);
    game.accusations = 4;
    setLedger(game, 5, 1, 1);
    game.stake = 3;
    // Score is after buying the exact hint shown: 1525 − 75 (codex half).
    game.score = 1450;
    const hidden = game.layout.items.find((i) => i.type === 'plant' && !i.found);
    game.hint = {
      kind: 'exact', era: hidden.wrongEra, price: 75,
      nx: hidden.slot.nx, ny: hidden.slot.ny,
    };
    game.escape = 57;
    game.streetClock = 161;
    game.message = 'HE PLANTED ANOTHER — 7 BECAME 8. STAKE 3x OR HE WALKS';
    // No centre stamp here: the headline carries it, and the exact-hint
    // ring + price pill must stay readable in this state.
  } else if (name === 'codex') {
    // Theatre Alley behind the campaign map + codex of earned tells.
    startStreet(game, 4);
    game.grades = ['S', 'A', 'B', 'A'];
    game.streetsWon = 4;
    markFound(game, 3);
    burnDecoys(game, 1);
    addEarlierCodex(game, 9);
    game.accusations = 6;
    setLedger(game, 3, 1, 1);
    game.stake = 2;
    game.score = 1250;
    game.escape = 35;
    game.streetClock = 84;
    game.overlay = 'codex';
    game.message = 'CODEX TELLS HALVE HINT PRICES';
  }
  game.demoFrozen = true;
  return game;
}
