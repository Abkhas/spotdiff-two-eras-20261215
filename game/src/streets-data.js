// streets-data.js — one job: the campaign content.
// 10 streets, each the SAME geometry in 1926 sepia and 2026 neon.
// The Anachronist plants 7 era-wrong objects per street; 6 decoys are
// differences time legitimately made. Accusing a decoy burns budget.

export const PLANTS_PER_STREET = 7;
export const DECOYS_PER_STREET = 6;
export const ACCUSATIONS_PER_STREET = 9;
export const STREETS_TO_WIN = 10;
export const STREETS_TO_LOSE = 3;
export const PLANT_ANOTHER_EVERY_SEC = 75;

// wrongEra 'past'  = a 2026 object smuggled into the 1926 panel.
// wrongEra 'future' = a 1926 object smuggled into the 2026 panel.
// tell = the codex line that discounts hints once you have caught one.
export const PLANT_KINDS = [
  { kind: 'drone', wrongEra: 'past', name: 'CAMERA DRONE', tell: 'Four rotors, one red eye.' },
  { kind: 'phone-sign', wrongEra: 'past', name: 'SMARTPHONE SIGN', tell: 'A glowing phone, door-tall.' },
  { kind: 'led-arrow', wrongEra: 'past', name: 'LED ARROW', tell: 'Magenta light tubes, too new.' },
  { kind: 'e-scooter', wrongEra: 'past', name: 'E-SCOOTER', tell: 'No chain, no horse, moving.' },
  { kind: 'solar-panel', wrongEra: 'past', name: 'SOLAR PANEL', tell: 'Blue glass grids = smuggled sun.' },
  { kind: 'vr-statue', wrongEra: 'past', name: 'VR STATUE', tell: 'A statue in a headset: his joke.' },
  { kind: 'barcode', wrongEra: 'past', name: 'BARCODE POSTER', tell: 'Stripes that scan = future.' },
  { kind: 'robot-dog', wrongEra: 'past', name: 'ROBOT DOG', tell: 'Metal legs, antenna ears.' },
  { kind: 'gramophone', wrongEra: 'future', name: 'GRAMOPHONE', tell: 'Brass horn, a century early.' },
  { kind: 'oil-lamp', wrongEra: 'future', name: 'OIL LAMP', tell: 'Open flame in neon glass.' },
  { kind: 'horse-cart', wrongEra: 'future', name: 'HORSE CART', tell: 'Wooden wheels by a light-tram.' },
  { kind: 'rotary-phone', wrongEra: 'future', name: 'ROTARY PHONE', tell: 'A dial you spin calls no one.' },
  { kind: 'typewriter', wrongEra: 'future', name: 'TYPEWRITER', tell: 'Iron keys, paper carriage.' },
  { kind: 'penny-farthing', wrongEra: 'future', name: 'PENNY-FARTHING', tell: 'One wheel taller than rider.' },
  { kind: 'candle-lamp', wrongEra: 'future', name: 'CANDLE CHANDELIER', tell: 'Wax candles under LED signs.' },
  { kind: 'steam-kettle', wrongEra: 'future', name: 'STEAM KETTLE', tell: 'A kettle steaming on pavement.' },
];

// Decoys changed honestly with time. Both panels show one; neither is wrong.
export const DECOY_KINDS = [
  { kind: 'flag', name: 'STREET FLAG', why: 'Flags are re-dyed every generation.' },
  { kind: 'clock', name: 'TOWER CLOCK', why: 'Clocks tell their own hour in each era.' },
  { kind: 'poster', name: 'THEATRE POSTER', why: 'Posters change with the season, honestly.' },
  { kind: 'awning', name: 'SHOP AWNING', why: 'Canvas fades; new owners re-stripe it.' },
  { kind: 'tree', name: 'STREET TREE', why: 'A hundred years grows a tree. That is allowed.' },
  { kind: 'bunting', name: 'FESTIVAL BUNTING', why: 'Bunting is re-hung for every festival.' },
  { kind: 'curtains', name: 'WINDOW CURTAINS', why: 'Curtains follow fashion, not smugglers.' },
  { kind: 'signboard', name: 'SHOP SIGNBOARD', why: 'Shops rename themselves across a century.' },
];

// Sixteen anchor slots per street, percent of panel. Plants, decoys and
// honest empty air share them, so position alone never gives a plant away.
export const SLOTS = [
  { id: 'roof-left', nx: 15, ny: 20 },
  { id: 'sky-right', nx: 82, ny: 19 },
  { id: 'sign-left', nx: 26, ny: 33 },
  { id: 'sign-centre', nx: 53, ny: 29 },
  { id: 'sign-right', nx: 79, ny: 35 },
  { id: 'window-left', nx: 11, ny: 50 },
  { id: 'poster-mid', nx: 37, ny: 52 },
  { id: 'awning-mid', nx: 65, ny: 53 },
  { id: 'window-right', nx: 90, ny: 51 },
  { id: 'lamp-left', nx: 7, ny: 68 },
  { id: 'door-mid', nx: 42, ny: 69 },
  { id: 'lamp-right', nx: 93, ny: 68 },
  { id: 'cart-left', nx: 20, ny: 86 },
  { id: 'tram-centre', nx: 50, ny: 84 },
  { id: 'cart-right', nx: 78, ny: 86 },
  { id: 'sky-left', nx: 45, ny: 18 },
];

// sky: day | dusk | night. shops: [1926 name, 2026 name] per building.
// heights: five building heights, identical geometry in both eras.
export const STREETS = [
  { name: 'LANTERN ROW', sky: 'dusk', seed: 1103, heights: [58, 72, 64, 78, 60],
    shops: [['TEA ROOM', 'BUBBLE TEA'], ['HABERDASH', 'SNEAKERS'], ['CLOCKS', 'PHONE FIX'], ['BAKERY', 'RAMEN BAR'], ['BOOKS', 'COMICS']] },
  { name: 'TRAM MARKET', sky: 'day', seed: 2207, heights: [66, 56, 80, 62, 74],
    shops: [['FISHMONGER', 'SUSHI GO'], ['MILLINER', 'CAPS+'], ['TOBACCO', 'VAPE NO'], ['GROCER', 'MART 24H'], ['FLORIST', 'PLANT LAB']] },
  { name: 'CLOCKTOWER BEND', sky: 'day', seed: 3311, heights: [74, 84, 58, 70, 64],
    shops: [['WATCHMAKER', 'SMARTWATCH'], ['HOTEL', 'HOSTEL POD'], ['PHARMACY', 'PHARMACY+'], ['TAILOR', 'STREETWEAR'], ['CAFE', 'ESPRESSO']] },
  { name: 'HARBOR STEPS', sky: 'dusk', seed: 4417, heights: [60, 70, 66, 82, 58],
    shops: [['CHANDLER', 'DIVE SHOP'], ['OYSTERS', 'OYSTER BAR'], ['ROPE WALK', 'GYM'], ['INN', 'BOUTIQUE INN'], ['NET MENDER', 'SURF CO']] },
  { name: 'THEATRE ALLEY', sky: 'night', seed: 5521, heights: [78, 62, 86, 66, 72],
    shops: [['PALACE', 'CINEMA X'], ['COSTUMES', 'COSPLAY'], ['SWEETS', 'CANDY LAB'], ['PIANO TUNER', 'SYNTH BAR'], ['TICKETS', 'TICKETS QR']] },
  { name: 'BAKER\u2019S MILE', sky: 'day', seed: 6623, heights: [56, 68, 74, 60, 80],
    shops: [['OVEN No.9', 'SOURDOUGH'], ['DAIRY', 'OAT MILK'], ['BUTCHER', 'BBQ JOINT'], ['JAM SHOP', 'JUICE BAR'], ['FLOUR MILL', 'NOODLE CO']] },
  { name: 'MUSEUM FRONT', sky: 'dusk', seed: 7729, heights: [84, 66, 78, 70, 62],
    shops: [['ANTIQUES', 'NFT? NO. ART'], ['PRINTS', 'POSTER CLUB'], ['MAPS', 'GPS CAFE'], ['BRONZE', '3D PRINT'], ['ARCHIVE', 'DATA BAR']] },
  { name: 'NIGHT BAZAAR', sky: 'night', seed: 8831, heights: [64, 80, 60, 76, 68],
    shops: [['SILK', 'NEON SILK'], ['SPICES', 'SPICE LAB'], ['LANTERNS', 'LED LANTERN'], ['TEA HOUSE', 'MATCHA'], ['FORTUNES', 'TAROT AI? NO']] },
  { name: 'STATION SQUARE', sky: 'day', seed: 9937, heights: [70, 60, 84, 64, 76],
    shops: [['LEFT LUGGAGE', 'LOCKERS'], ['NEWS STAND', 'NEWS APP'], ['CAB OFFICE', 'RIDE HAIL'], ['BUFFET', 'FOOD HALL'], ['TELEGRAMS', 'MESSAGES']] },
  { name: 'THE ANACHRONIST\u2019S ROOF', sky: 'night', seed: 10441, heights: [88, 72, 92, 74, 84],
    shops: [['HIS DOOR', 'HIS DOOR'], ['NO SHOP', 'NO SHOP'], ['TIME', 'TIME'], ['KEEP OUT', 'KEEP OUT'], ['1926', '2026']] },
];

// Small deterministic RNG so every street is identical on every load,
// in both panels, and in the seeded screenshot states.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Build one street's hidden layout: 7 plants + 6 decoys on distinct slots,
// 3 slots left honestly empty. Extra plants (slow play) draw from spares.
export function buildStreetLayout(streetIndex) {
  const street = STREETS[streetIndex];
  const rng = mulberry32(street.seed);
  const slots = shuffled(SLOTS, rng);
  const plants = shuffled(PLANT_KINDS, rng);
  const decoys = shuffled(DECOY_KINDS, rng);
  const items = [];
  for (let i = 0; i < PLANTS_PER_STREET; i++) {
    items.push({
      type: 'plant', kind: plants[i].kind, name: plants[i].name,
      tell: plants[i].tell, wrongEra: plants[i].wrongEra,
      slot: slots[i], found: false, foundOrder: 0, extra: false,
    });
  }
  for (let i = 0; i < DECOYS_PER_STREET; i++) {
    items.push({
      type: 'decoy', kind: decoys[i].kind, name: decoys[i].name,
      why: decoys[i].why, slot: slots[PLANTS_PER_STREET + i],
      burned: false,
    });
  }
  const sparePlants = plants.slice(PLANTS_PER_STREET).map((p, i) => ({
    type: 'plant', kind: p.kind, name: p.name, tell: p.tell,
    wrongEra: p.wrongEra, slot: slots[13 + (i % 3)], found: false,
    foundOrder: 0, extra: true,
  }));
  return { street, items, sparePlants, emptySlots: slots.slice(13) };
}
