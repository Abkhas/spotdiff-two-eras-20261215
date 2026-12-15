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

function burnDecoys(game, count) {
  const decoys = game.layout.items.filter((i) => i.type === 'decoy');
  for (let i = 0; i < count; i++) decoys[i].burned = true;
  game.decoysBurned = count;
  return decoys[0];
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
    // Street 3, mid-hunt: 3 found (one at 3x, refunded), 1 decoy burned.
    // 9 - 3 calls - 1 decoy + 1 refund = 6 accusations, 4 plants remain.
    startStreet(game, 2);
    game.grades = ['S', 'A'];
    game.streetsWon = 2;
    markFound(game, 3);
    burnDecoys(game, 1);
    addEarlierCodex(game, 7);
    game.accusations = 6;
    game.stake = 3;
    game.score = 600;
    game.escape = 28;
    game.streetClock = 96;
    game.message = 'STAKE 3x ON THE NEXT CALL OR HE WALKS — WRONG 3x BURNS 3 ACCUSATIONS';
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
    game.stake = 1;
    game.score = 200;
    game.escape = 41;
    game.streetClock = 132;
    game.message = `DECOY BURNED — ${decoy.name}. ${decoy.why} STAKE LOCKED 1x.`;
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
    game.stake = 3;
    game.score = 1450;
    game.escape = 57;
    game.streetClock = 161;
    game.message = 'HE PLANTED ANOTHER — 7 BECAME 8 PLANTS. STAKE 3x, CALL TRUE, OR HE WALKS';
    game.stamp = { text: 'HE PLANTED ANOTHER!', colour: '#7c2d8e', until: 1e9 };
  } else if (name === 'codex') {
    // Theatre Alley behind the campaign map + codex of earned tells.
    startStreet(game, 4);
    game.grades = ['S', 'A', 'B', 'A'];
    game.streetsWon = 4;
    markFound(game, 3);
    burnDecoys(game, 1);
    addEarlierCodex(game, 9);
    game.accusations = 6;
    game.stake = 2;
    game.score = 1250;
    game.escape = 35;
    game.streetClock = 84;
    game.overlay = 'codex';
    game.message = 'CODEX TELLS HALVE HINT PRICES — KNOWLEDGE IS CURRENCY';
  }
  game.demoFrozen = true;
  return game;
}
