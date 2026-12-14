// === Honeybell Cove: Stardew Valley Edition Upgrade ===
// Extends game.js cleanly while preserving original save compatibility (key: 'honeybell7').

// 1. Extend items (indices 23..46) & keep original 0..22 intact
const EXTRA_ITEMS = [
  ['Carp', 22], ['Bass', 34], ['Sardine', 16], ['Tuna', 54],
  ['Catfish', 68], ['Pufferfish', 82], ['Crimson Legend', 165],
  ['Iron Ore', 20], ['Gold Ore', 38], ['Geode', 32],
  ['Mayonnaise', 36], ['Cheese', 54], ['Cloth', 78], ['Wine', 135],
  ['Jam', 88], ['Iron Bar', 65], ['Gold Bar', 120],
  ['Quality Fertilizer', 14], ['Basic Sprinkler', 45], ['Quality Sprinkler', 95],
  ['Fried Egg', 26], ['Berry Tart', 52], ['Fish Chowder', 74], ['Pumpkin Soup', 98]
];
for (const [name, val] of EXTRA_ITEMS) {
  items.push(name);
  values.push(val);
}

// 2. Constants for Stardew systems
const REGROW_CROPS = new Set([1, 2, 7, 9]); // Corn, Berry, Tomato, Grape
const QUALITY_NAMES = ['', 'Silver', 'Gold', 'Iridium'];
const QUALITY_MULT = [1, 1.25, 1.5, 2.0];
const QUALITY_COLORS = ['', '#c7dfee', '#ffd54a', '#d484ff'];

// Fish species catalog (id in items[], name, zones[], seasons[], rainOnly, minCm, maxCm, speed, diff)
const FISH_SPECIES = [
  { id: 4,  name: 'Trout',          zones: [0, 7, 9], seasons: [0, 1, 2, 3], rain: false, min: 22, max: 52, speed: 1.0, diff: 18 },
  { id: 23, name: 'Carp',           zones: [0, 9],    seasons: [0, 1, 2, 3], rain: false, min: 25, max: 60, speed: 0.75, diff: 14 },
  { id: 25, name: 'Sardine',        zones: [3, 7],    seasons: [0, 2, 3],    rain: false, min: 10, max: 24, speed: 0.9, diff: 16 },
  { id: 24, name: 'Bass',           zones: [0, 9],    seasons: [0, 1, 2],    rain: false, min: 28, max: 68, speed: 1.2, diff: 22 },
  { id: 26, name: 'Tuna',           zones: [3, 7],    seasons: [1, 3],       rain: false, min: 45, max: 115, speed: 1.45, diff: 28 },
  { id: 27, name: 'Catfish',        zones: [0, 9],    seasons: [0, 2],       rain: true,  min: 38, max: 88, speed: 1.65, diff: 32 },
  { id: 28, name: 'Pufferfish',     zones: [3],       seasons: [1],          rain: false, min: 18, max: 42, speed: 1.85, diff: 35 },
  { id: 29, name: 'Crimson Legend', zones: [3, 7],    seasons: [0, 1, 2, 3], rain: false, min: 95, max: 160, speed: 2.2, diff: 42 }
];

// Resident birthdays: [season (0..3), day (1..7)]
const BIRTHDAYS = [
  [0, 4], // Pip - Bloom 4
  [1, 2], // Mira - Sun 2
  [2, 5], // Sol - Amber 5
  [0, 6], // Nell - Bloom 6
  [2, 2], // Bram - Amber 2
  [3, 3], // Iris - Frost 3
  [1, 5], // Jun - Sun 5
  [2, 7], // Tess - Amber 7
  [3, 6], // Rowan - Frost 6
  [1, 7]  // Lumi - Sun 7
];

// Community Center Bundles (6 bundles)
const CC_BUNDLES = [
  {
    id: 'crops', name: 'Bloom & Harvest Bundle',
    room: 'Pantry', reward: 'Unlocks Quality Sprinklers + gifts 2 Quality Sprinklers',
    reqs: [0, 1, 2, 3] // Radish, Corn, Berry, Pumpkin
  },
  {
    id: 'artisan', name: 'Artisan Pantry Bundle',
    room: 'Greenhouse Wing', reward: 'Greenhouse Blessing: all farm crops grow 1 night faster',
    reqs: [7, 16, 17, 18] // Egg, Milk, Wool, Honey
  },
  {
    id: 'fish', name: 'Fish Tank Bundle',
    room: 'Aquarium', reward: 'Restores the Tidewalk bridge to Reed Marsh',
    reqs: [4, 23, 25, 24] // Trout, Carp, Sardine, Bass
  },
  {
    id: 'boiler', name: 'Boiler Room Bundle',
    room: 'Boiler Room', reward: 'Restores the Hill Tram across the valley',
    reqs: [5, 30, 20] // Copper, Iron Ore, Crystal
  },
  {
    id: 'crafts', name: 'Crafts Room Bundle',
    room: 'Crafts Room', reward: 'Opens the Seed Library (2 free seasonal seeds daily)',
    reqs: [6, 21, 19] // Timber, Mushroom, Pearl
  },
  {
    id: 'vault', name: 'Town Vault Bundle',
    room: 'Vault', reward: 'Golden Charm: +15% permanent bonus to all sales',
    coins: 500
  }
];

// Cooking recipes with Stardew buffs
const COOK_RECIPES = [
  { out: 43, name: 'Fried Egg',     reqs: [[7, 1]],            hp: 10, en: 12, buff: { name: 'Speed +1', stat: 'speed', amount: 1 } },
  { out: 22, name: 'Mushroom Stew', reqs: [[21, 1], [7, 1]],   hp: 16, en: 12, buff: { name: 'Attack +2', stat: 'attack', amount: 2 } },
  { out: 44, name: 'Berry Tart',    reqs: [[2, 1], [7, 1]],    hp: 14, en: 16, buff: { name: 'Fishing +2', stat: 'fish', amount: 2 } },
  { out: 45, name: 'Fish Chowder',  reqs: [[4, 1], [16, 1]],   hp: 18, en: 18, buff: { name: 'Fishing +3', stat: 'fish', amount: 3 } },
  { out: 46, name: 'Pumpkin Soup',  reqs: [[3, 1], [16, 1]],   hp: 22, en: 22, buff: { name: 'Luck +2', stat: 'luck', amount: 2 } },
  { out: 22, name: 'Starfruit Feast', reqs: [[15, 1], [18, 1]], hp: 32, en: 32, buff: { name: 'Luck +3', stat: 'luck', amount: 3 } }
];

const LIVING_TIPS = [
  'Tip: Hold Space or click rapidly in the fishing bar to keep the green zone behind lively fish!',
  'Tip: Corn, Berry, Tomato, and Grape plants regrow every 2 watered nights after the first harvest.',
  'Tip: Check the TV Fortune Teller daily! High luck boosts crop star quality, geodes, and rare fish.',
  'Tip: Upgrade your Watering Can and Hoe at Copper & Pine in Linden Town to tend up to 3x3 tiles at once!',
  'Tip: Donate items individually to the 6 Community Hall bundles — completing them unlocks valley-wide perks.',
  'Tip: Load Artisan Machines in your Workshop to turn eggs into Mayo, milk into Cheese, and fruit into Wine!',
  'Tip: Gifts given on a neighbor’s birthday (marked with a heart on the Planner calendar) grant +3 Hearts!'
];

// Tool upgrade names & costs
const TOOL_META = [
  { key: 'water', name: 'Watering Can', desc: ['1 tile', '3 tiles row', '3x2 area', '3x3 area'] },
  { key: 'hoe',   name: 'Hoe',          desc: ['1 tile', '3 tiles row', '3x2 area', '3x3 area'] },
  { key: 'pick',  name: 'Pickaxe',      desc: ['Base ore', '+1 ore & Iron', '+2 ore & Gold', '+3 ore & Geodes'] },
  { key: 'axe',   name: 'Axe',          desc: ['Base timber', '+1 timber', '+2 timber', '+3 timber'] }
];
const TOOL_TIERS = ['Starter', 'Copper', 'Iron', 'Gold'];
const TOOL_COSTS = [
  { g: 120, mat: 5,  matName: 'Copper', count: 4 },
  { g: 260, mat: 38, matName: 'Iron Bar', count: 3 },
  { g: 520, mat: 39, matName: 'Gold Bar', count: 3 }
];

// 3. Migrate & initialize new state fields safely
const _origMigrate = migrate;
migrate = function () {
  _origMigrate();
  if (!s.qual) s.qual = {};
  if (!s.fert) s.fert = {};
  if (!s.sprinklers) s.sprinklers = {};
  if (!s.toolLv) s.toolLv = { water: 0, hoe: 0, axe: 0, pick: 0 };
  if (!s.bundles) s.bundles = {};
  if (!s.fishLog) s.fishLog = {};
  if (!s.machines) s.machines = [];
  if (s.luck === undefined) s.luck = 0;
  if (s.buff === undefined) s.buff = null;
  if (!s.mineMax) s.mineMax = Math.max(1, (s.clear || 0) + 1);
  if (!s.oreNodes) s.oreNodes = [];
  if (!s.bundleRewards) s.bundleRewards = {};
  while (s.bag.length < items.length) s.bag.push(0);
  while (s.crate.length < items.length) s.crate.push(0);
};
migrate();

// 4. Floating text popups & seasonal ambient particles
const popups = [];
function popup(x, y, text, color = '#fff5b8') {
  popups.push({ x, y, text, color, start: performance.now() });
}

const particles = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 73) % 480,
  y: (i * 47) % 288,
  vx: ((i % 5) - 2) * 0.12,
  vy: 0.22 + (i % 4) * 0.08,
  phase: i * 0.7
}));

function drawParticles() {
  if (!outside()) return;
  const se = season();
  const isNight = s.minute >= 1080;
  for (let p of particles) {
    p.x = (p.x + p.vx + Math.sin(t / 900 + p.phase) * 0.25 + 480) % 480;
    p.y = (p.y + (se === 1 && isNight ? Math.cos(t / 700 + p.phase) * 0.15 : p.vy) + 288) % 288;
    const gx = Math.round(ox(s.zone) * 24 + p.x);
    const gy = Math.round(oy(s.zone) * 24 + p.y);
    if (se === 0) {
      // Bloom pink petals
      R(gx, gy, 3, 2, '#ffb5cb');
      R(gx + 1, gy + 1, 2, 1, '#ffe4ee');
    } else if (se === 1) {
      // Sun fireflies at evening, golden pollen by day
      if (isNight) {
        const pulse = 0.5 + 0.5 * Math.sin(t / 240 + p.phase);
        R(gx, gy, 2, 2, pulse > 0.5 ? '#d9ff70' : '#85c441');
      } else {
        R(gx, gy, 2, 2, '#fff5a688');
      }
    } else if (se === 2) {
      // Amber autumn leaves
      R(gx, gy, 3, 2, p.phase % 2 > 1 ? '#eb7838' : '#f2b846');
    } else {
      // Frost snowflakes
      R(gx, gy, 2, 2, '#ffffffcc');
    }
  }
}

// 5. Pixel-art item icons for new items (23..46) without breaking original glyph(30..51)
const EXTRA_ICONS = {
  23: ['#8fa4b8', '#c6d6e2', '......bb./....bbwwb/.bbwwwwwb/bwwwwwwrb/.bbwwwwwb/....bbwwb/......bb.'],
  24: ['#3e7d54', '#94d67c', '......bb./....bbggb/.bbgggggb/bggggggrb/.bbgggggb/....bbggb/......bb.'],
  25: ['#4b7cb5', '#b9dcf5', '........./.....bbb./..bbbwwwb/bbwwwwwrb/..bbbwwwb/.....bbb./.........'],
  26: ['#2b548f', '#72b6f0', '.....bbb./...bbwwwb/.bbwwwwwb/bwwwwwrrb/.bbwwwwwb/...bbwwwb/.....bbb.'],
  27: ['#5b527a', '#9c94c2', '....bbb../..bbwwwbb/bwwwwwwrb/bbwwwwwbb/..bbbbb../........./.........'],
  28: ['#d69c31', '#ffe875', '..b.b.b../.bwwwwwb./bwwwwwwrb/bwwwwwwwb/.bwwwwwb./..b.b.b../.........'],
  29: ['#b8273e', '#ff7078', '...bbbb../.bbwwwwb./bwwwwrrrb/bwwwwwrrb/.bbwwwwb./...bbbb../.........'],
  30: ['#596c85', '#9ec2e6', '...bbb.../..bwwwb../.bwwrrrb./bwwrrrrrb/.bbbbbbb./........./.........'],
  31: ['#b57e22', '#ffe052', '...bbb.../..bwwwb../.bwwrrrb./bwwrrrrrb/.bbbbbbb./........./.........'],
  32: ['#564a6b', '#b89cf2', '..bbbbb../.bwwwwwb./bwrrrrrwb/bwwrrrwwb/.bwwwwwb./..bbbbb../.........'],
  33: ['#d4a44a', '#fffbe0', '...bbb.../..bwwwb../.bwwwwrb./.bwwwwwb./.bwwwwwb./..bbbbb../.........'],
  34: ['#d98926', '#ffe461', '....bbb../..bbwwwb./.bwwwwrb./bwwwwwrrb/bwwwwwwwb/.bbbbbbb./.........'],
  35: ['#c96f8f', '#ffd9e8', '.bbbbbbb./bwwrwrwwb/bwwwwwrrb/bwwrwrwwb/.bbbbbbb./........./.........'],
  36: ['#6e254d', '#d64b86', '...bbb.../...bwb.../../.bwb.../..bwwwb../.bwrrrwb./.bwrrrwb./..bbbbb..'],
  37: ['#b53844', '#ff707a', '..bbbbb../..bwwwb../.bwwrrrb./.bwwrrrb./.bwwrrrb./..bbbbb../.........'],
  38: ['#61758f', '#b8cde6', '..bbbbb../.bwwwwwb./bwwwwrrrb/bwwwwrrrb/.bbbbbbb./........./.........'],
  39: ['#bd811c', '#ffe259', '..bbbbb../.bwwwwwb./bwwwwrrrb/bwwwwrrrb/.bbbbbbb./........./.........'],
  40: ['#4a7a3b', '#98e06c', '..bbbbb../.bwwwwwb./bwwgggwwb/bwwgggwwb/.bbbbbbb./........./.........'],
  41: ['#4d6b8a', '#8fd6f2', '...bbb.../...bwb.../bbbwwwbbb/bwwrrrwwb/bbbwwwbbb/...bwb.../...bbb...'],
  42: ['#85601d', '#ffd959', '...bbb.../..bwwwb../bbwwrrrbb/bwrrrrrwb/bbwwrrrbb/..bwwwb../...bbb...'],
  43: ['#d9a038', '#fff8de', '..bbbbb../.bwwwwwb./bwwrrrwwb/bwwrrrwwb/.bwwwwwb./..bbbbb../.........'],
  44: ['#a8385c', '#ff94b2', '..bbbbb../.bwrrrwb./bwwrrrwwb/bwwwwwrrb/.bbbbbbb./........./.........'],
  45: ['#c97b3e', '#fff0b8', '..w..w.../..bbbbb../bwwwwwwwb/bwrrrrrwb/.bwwwwwb./..bbbbb../.........'],
  46: ['#cc6420', '#ffb347', '..w..w.../..bbbbb../bwwwwwwwb/bwrrrrrwb/.bwwwwwb./..bbbbb../.........']
};

const _origGlyph = glyph;
function itemGlyph(id) {
  if (id < 23) return _origGlyph(id);
  const spec = EXTRA_ICONS[id];
  if (!spec) return _origGlyph(4);
  const [dark, bright, pat] = spec;
  const map = { b: '#482e32', w: bright, r: dark, g: bright };
  const rows = pat.split('/').map(r => r.padEnd(9, '.').slice(0, 9));
  return '<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">' +
    rows.flatMap((row, y) => [...row].map((v, x) =>
      v === '.' ? '' : `<rect x="${x}" y="${y}" width="1" height="1" fill="${map[v] || bright}"/>`
    )).join('') + '</svg>';
}

// 6. Enhanced sale price (Golden Charm bundle + Artisan/Fish/Mining ranks)
const _origSale = sale;
sale = function (i) {
  let base = _origSale(i);
  if (i >= 23 && i <= 29) base = values[i] + 4 * rank(1); // New fish scale with Angling
  if (i === 30 || i === 31 || i === 32) base = values[i] + 3 * rank(3); // Ore/Geode scale with Mining
  if (i >= 33 && i <= 37) base = values[i] + 3 * rank(0); // Artisan goods scale with Cultivation
  if (i === 38 || i === 39) base = values[i] + 4 * rank(3); // Smelted bars
  if (s.bundleRewards?.vault) base = Math.ceil(base * 1.15);
  return base;
};

// Quality roll helper (0=Normal, 1=Silver, 2=Gold, 3=Iridium)
function rollQuality(skillIdx, fertLevel = 0) {
  const r = rank(skillIdx);
  const luckBonus = (s.luck || 0) * 0.06 + (s.buff?.stat === 'luck' ? s.buff.amount * 0.05 : 0);
  const score = Math.random() + r * 0.08 + fertLevel * 0.22 + luckBonus;
  if (score > 1.28) return 3;
  if (score > 1.02) return 2;
  if (score > 0.72) return 1;
  return 0;
}

function awardQualityBonus(itemId, qual, wxPos, wyPos, labelPrefix = '') {
  if (!qual) return '';
  const extra = Math.round(sale(itemId) * (QUALITY_MULT[qual] - 1));
  if (extra > 0) s.g += extra;
  const tag = `${QUALITY_NAMES[qual]} ★`;
  popup(wxPos, wyPos - 18, `${labelPrefix}${tag} (+${extra}g)`, QUALITY_COLORS[qual]);
  return tag;
}

// 7. Override inventory() & inspectItem() safely using seed base 100 + category filters
let invCat = 'owned';
function setInvCat(cat) {
  invCat = cat;
  inventory(cat);
}
window.setInvCat = setInvCat;

inventory = function (cat = invCat) {
  invCat = cat || 'owned';
  const tabs = [
    ['owned', 'Owned'],
    ['seeds', 'Seeds'],
    ['crops', 'Crops & Fish'],
    ['artisan', 'Artisan & Gear'],
    ['all', 'All']
  ];
  const tabHtml = `<div class="inv-tabs">${tabs.map(([id, lbl]) =>
    `<button class="tab-btn ${invCat === id ? 'chosen' : ''}" onclick="setInvCat('${id}')">${lbl}</button>`
  ).join('')}</div>`;

  menu('Backpack', `Select a seed to equip or an item to use, place, or sell. <b>${s.g} coins</b>${tabHtml}<div id="goods"></div>`);
  d.className = 'pack';
  d.scrollTop = 0;

  const isCropOrFish = i => (i >= 0 && i <= 4) || (i >= 8 && i <= 15) || (i >= 23 && i <= 29);
  const seedRows = crop.map((v, i) => ({ name: v, count: s.seeds[i], id: 100 + i, ico: _origGlyph(40 + i) }));
  const itemRows = items.map((v, i) => ({ name: v, count: s.bag[i], id: i, ico: itemGlyph(i), idx: i }));

  const sections = [];
  if (invCat === 'owned' || invCat === 'seeds' || invCat === 'all') {
    const list = invCat === 'owned' ? seedRows.filter(x => x.count > 0) : seedRows;
    if (list.length || invCat !== 'owned') sections.push(['Seeds', list]);
  }
  if (invCat !== 'seeds') {
    let list = itemRows;
    if (invCat === 'owned') list = itemRows.filter(x => x.count > 0);
    else if (invCat === 'crops') list = itemRows.filter(x => isCropOrFish(x.idx));
    else if (invCat === 'artisan') list = itemRows.filter(x => !isCropOrFish(x.idx));
    if (list.length || invCat !== 'owned') sections.push(['Harvest & supplies', list]);
  }

  $('goods').innerHTML = sections.length
    ? sections.map(([name, list]) =>
        `<h3>${name}</h3><div class="grid">${list.map(x =>
          `<button class="${x.count ? '' : 'empty'}" onclick="inspectItem(${x.id})">${x.ico}<b>${x.count}</b>${x.name}</button>`
        ).join('')}</div>`
      ).join('')
    : '<p>Your backpack is empty — harvest crops, forage, or buy seeds at the Market!</p>';
};

function placeFarmSupply(id) {
  if (s.zone !== 0) {
    update('Go to Bell Farm to use fertilizers and sprinklers!');
    return;
  }
  const farmTiles = [];
  for (let y = 5; y <= 9; y++) {
    for (let x = 3; x <= 10; x++) {
      const k = y * 20 + x;
      if (id === 40 && !s.fert[k]) farmTiles.push([x, y, k]);
      if ((id === 41 || id === 42) && !s.sprinklers[k] && !s.farm[k]) farmTiles.push([x, y, k]);
    }
  }
  // Prefer tile in front or under player, else first free plot
  const fxTile = Math.max(3, Math.min(10, s.x + face[0]));
  const fyTile = Math.max(5, Math.min(9, s.y + face[1]));
  const prefK = fyTile * 20 + fxTile;
  let chosen = farmTiles.find(([, , k]) => k === prefK) || farmTiles[0];
  if (!chosen) {
    update(id === 40 ? 'All farm plots already have fertilizer!' : 'Clear a farm tile first to place a sprinkler!');
    return;
  }
  s.bag[id]--;
  const [tx, ty, tk] = chosen;
  if (id === 40) {
    s.fert[tk] = 1;
    popup(tx * 24 + 12, ty * 24, 'Fertilized!', '#98e06c');
    update('Applied Quality Fertilizer to Bell Farm plot!');
  } else {
    s.sprinklers[tk] = id === 41 ? 1 : 2;
    waterAroundSprinkler(tx, ty, s.sprinklers[tk]);
    popup(tx * 24 + 12, ty * 24, id === 41 ? 'Basic Sprinkler!' : 'Quality Sprinkler!', '#8fd6f2');
    update(`Placed ${items[id]} on Bell Farm! Auto-waters every morning.`);
  }
  sound('reward');
}

function waterAroundSprinkler(sx, sy, tier) {
  const offsets = tier === 1
    ? [[0, -1], [0, 1], [-1, 0], [1, 0]]
    : [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  for (const [dx, dy] of offsets) {
    const x = sx + dx, y = sy + dy;
    if (x >= 3 && x <= 10 && y >= 5 && y <= 9) {
      const a = s.farm[y * 20 + x];
      if (a) a.w = true;
    }
  }
}

inspectItem = function (n) {
  d.close();
  if (n >= 100) { choose(n - 100); return; }
  const a = [];
  const dish = COOK_RECIPES.find(r => r.out === n);
  const simpleFoods = { 21: [4, 2], 7: [5, 6], 16: [8, 5], 33: [10, 10], 34: [14, 14], 36: [18, 20], 37: [12, 14] };
  if (s.bag[n]) {
    if (n === 40 || n === 41 || n === 42) {
      a.push([`Use on Bell Farm`, () => placeFarmSupply(n)]);
    }
    if (n === 32) {
      a.push(['Crack Geode in Copper & Pine (or visit town)', () => crackGeode()]);
    }
    a.push([`Ship all overnight · ${s.bag[n] * quote(n)} coins`, () => { ship(n, s.bag[n]); shipping(); }]);
    if (dish || simpleFoods[n]) {
      const hpAdd = dish ? dish.hp : simpleFoods[n][0];
      const enAdd = dish ? dish.en : simpleFoods[n][1];
      a.push([`Eat · +${hpAdd} HP, +${enAdd} Energy${dish ? ` (${dish.buff.name})` : ''}`, () => {
        s.bag[n]--;
        s.hp = Math.min(maxHP(), s.hp + hpAdd);
        s.e = Math.min(24 + 8 * s.tools, s.e + enAdd);
        if (dish) s.buff = { ...dish.buff };
        sound('reward');
        update(`Ate ${items[n]}!${dish ? ' Buff: ' + dish.buff.name : ''}`);
      }]);
    }
    for (const count of new Set([1, s.bag[n]])) {
      a.push([`Sell ${count} · ${count * sale(n)} coins`, () => {
        s.bag[n] -= count;
        s.g += count * sale(n);
        update(`Sold ${items[n]}`);
        inventory();
      }]);
    }
  }
  const note = n === 19 ? 'Keep one for a proposal.'
    : n === 20 ? 'Spend in the caves to upgrade power.'
    : (n === 6 || n === 5 || n === 38 || n === 39) ? 'Used for crafting & tool upgrades.'
    : n >= 40 && n <= 42 ? 'Place on Bell Farm soil.'
    : 'Stored in your backpack.';
  menu(`${items[n]} ×${s.bag[n]}`, `${sale(n)} coins each · ${note}`, [...a, ['Back to bag', inventory]]);
};

// Override heal() so it shows all cooked dishes & edible items cleanly
heal = function () {
  const edibleIds = [22, 43, 44, 45, 46, 33, 34, 37, 36, 21, 7, 16];
  const rows = [];
  for (const id of edibleIds) {
    if (!s.bag[id]) continue;
    const dish = COOK_RECIPES.find(r => r.out === id);
    const simple = { 21: [4, 2], 7: [5, 6], 16: [8, 5], 33: [10, 10], 34: [14, 14], 36: [18, 20], 37: [12, 14] }[id];
    const hpAdd = dish ? dish.hp : simple[0];
    const enAdd = dish ? dish.en : simple[1];
    rows.push([`${items[id]} ×${s.bag[id]} · +${hpAdd} HP +${enAdd} EN${dish ? ' · ' + dish.buff.name : ''}`, () => {
      s.bag[id]--;
      s.hp = Math.min(maxHP(), s.hp + hpAdd);
      s.e = Math.min(24 + 8 * s.tools, s.e + enAdd);
      if (dish) s.buff = { ...dish.buff };
      sound('reward');
      update(`Ate ${items[id]}!${dish ? ' Active buff: ' + dish.buff.name : ''}`);
    }]);
  }
  menu('Provisions', `Health ${s.hp}/${maxHP()} · Energy ${s.e}/${24 + 8 * s.tools}${s.buff ? ' · Buff: <b>' + s.buff.name + '</b>' : ''}`,
    rows.length ? rows : [['Cook in Cottage Kitchen or forage mushrooms', () => {}]]);
};

// 8. System A: Crop Quality, Regrowing Crops & Area Tools (Hoe/Watering Can)
function areaOffsets(lv) {
  if (lv <= 0) return [[0, 0]];
  if (lv === 1) return [[-1, 0], [0, 0], [1, 0]];
  if (lv === 2) return [[-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  return [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
}

const _origTill = till;
till = function (a) {
  const lv = s.toolLv?.hoe || 0;
  if (lv === 0) return _origTill(a);
  if (!spend()) return;
  let count = 0;
  for (const [dx, dy] of areaOffsets(lv)) {
    const x = a.x + dx, y = a.y + dy;
    if (x >= 3 && x <= 10 && y >= 5 && y <= 9) {
      const k = y * 20 + x;
      if (!s.tilled[k] && !s.farm[k] && !s.sprinklers[k]) {
        s.tilled[k] = true;
        count++;
      }
    }
  }
  if (count) {
    earn(0, count);
    sound('work');
    popup(a.X * 24 + 12, a.Y * 24, `Tilled ${count} plots!`, '#ffd480');
    update(`Prepared ${count} soil plots with ${TOOL_TIERS[lv]} Hoe.`);
  } else {
    s.e++;
    update('Soil already ready.');
  }
};

const _origAct = act;
act = function (x, y) {
  if (x < 0 || x >= 20 || y < 0 || y >= 12) return;
  const k = y * 20 + x;

  // Bell Farm custom overrides
  if (s.zone === 0) {
    // Sprinkler tile click
    if (s.sprinklers[k]) {
      const tier = s.sprinklers[k];
      menu(tier === 1 ? 'Basic Sprinkler' : 'Quality Sprinkler',
        tier === 1 ? 'Automatically waters 4 adjacent tiles every morning.' : 'Automatically waters all 8 surrounding tiles every morning.',
        [['Pick up sprinkler', () => {
          delete s.sprinklers[k];
          s.bag[tier === 1 ? 41 : 42]++;
          update('Picked up sprinkler into Backpack.');
        }]]);
      return;
    }

    // Farm plot actions (Harvest w/ quality & regrow, Multi-tile Water, Plant w/ Greenhouse & Fertilizer)
    if (x >= 3 && x <= 10 && y >= 5 && y <= 9) {
      const a = s.farm[k];
      // Harvest ripe crop
      if (a && a.age >= days[a.i]) {
        const cropIdx = a.i;
        const itemId = slot(cropIdx);
        const fert = s.fert[k] || 0;
        const q = rollQuality(0, fert);
        earn(0, 2);
        s.bag[itemId]++;
        s.grown[cropIdx] = 1;
        const wxp = x * 24 + 12, wyp = y * 24 + 12;
        if (q > 0) {
          awardQualityBonus(itemId, q, wxp, wyp, '+1 ');
        } else {
          popup(wxp, wyp - 10, `+1 ${crop[cropIdx]}`, '#a7f070');
        }
        if (REGROW_CROPS.has(cropIdx)) {
          a.age = Math.max(0, days[cropIdx] - 2);
          a.w = !!(s.rain || s.well);
          update(`Harvested ${q ? QUALITY_NAMES[q] + ' ' : ''}${crop[cropIdx]}! Plant regrows in 2 nights.`);
        } else {
          delete s.farm[k];
          delete s.fert[k];
          update(`Harvested ${q ? QUALITY_NAMES[q] + ' ' : ''}${crop[cropIdx]}!`);
        }
        sound('reward');
        return;
      }

      // Watering (with Watering Can tier)
      if (a) {
        if (a.w) return update(`${crop[a.i]} • watered • ${Math.max(1, days[a.i] - a.age)} nights left`);
        const wlv = s.toolLv?.water || 0;
        if (!spend()) return;
        let watered = 0;
        for (const [dx, dy] of areaOffsets(wlv)) {
          const tx = x + dx, ty = y + dy;
          if (tx >= 3 && tx <= 10 && ty >= 5 && ty <= 9) {
            const p = s.farm[ty * 20 + tx];
            if (p && !p.w) { p.w = true; watered++; }
          }
        }
        if (!watered) a.w = true;
        sound('water');
        if (wlv > 0 && watered > 1) popup(x * 24 + 12, y * 24, `Watered ${watered}!`, '#80e4ff');
        update(`Watered ${watered > 1 ? watered + ' crops' : crop[a.i]}`);
        return;
      }

      // Planting (Greenhouse bundle starts crops 1 night ahead)
      if (!s.seeds[tool]) return seeds();
      if (spend()) {
        const prep = s.tilled[k] || s.compost > 0 || s.bundleRewards?.artisan;
        if (!s.tilled[k] && !s.bundleRewards?.artisan && s.compost > 0) s.compost--;
        delete s.tilled[k];
        s.seeds[tool]--;
        s.farm[k] = {
          i: tool,
          age: prep ? 1 : 0,
          w: !!(s.rain || s.well || s.bundleRewards?.artisan)
        };
        popup(x * 24 + 12, y * 24, `Planted ${crop[tool]}`, '#d8f58a');
        update(s.farm[k].w ? 'Planted and watered.' : 'Planted! Click again to water.');
      }
      return;
    }

    // Trees & Rocks on Farm with Axe/Pickaxe bonuses
    for (const [arr, used, id] of [[trees, s.wood, 6], [rocks, s.rocks, 5]]) {
      if (arr.includes(k)) {
        if (used.includes(k)) return update('Returns tomorrow.');
        if (spend(2)) {
          const toolBonus = id === 5 ? (s.toolLv?.pick || 0) : (s.toolLv?.axe || 0);
          const qty = 1 + toolBonus;
          earn(id === 5 ? 3 : 2, 1 + toolBonus);
          used.push(k);
          s.bag[id] += qty;
          popup(x * 24 + 12, y * 24, `+${qty} ${items[id]}`, id === 5 ? '#ffaa66' : '#c9965b');
          update(`${items[id]} ×${s.bag[id]}`);
        }
        return;
      }
    }
  }

  return _origAct(x, y);
};

// 9. System B: Live Stardew Fishing Minigame + 8 Species + Angler's Log
let fishLoopId = 0;
let fishKeyDown = null;
let fishKeyUp = null;

function pickFishForZone() {
  const se = season();
  const pool = FISH_SPECIES.filter(f =>
    f.zones.includes(s.zone) &&
    f.seasons.includes(se) &&
    (!f.rain || s.rain)
  );
  const candidates = pool.length ? pool : [FISH_SPECIES[0]];
  // Legend only appears rarely with high angling or luck
  const filtered = candidates.filter(f => f.id !== 29 || (rank(1) >= 2 && Math.random() < 0.18 + (s.luck || 0) * 0.05));
  const list = filtered.length ? filtered : [FISH_SPECIES[0]];
  return list[Math.floor(Math.random() * list.length)];
}

function stopFishLoop() {
  if (fishLoopId) { cancelAnimationFrame(fishLoopId); fishLoopId = 0; }
  if (fishKeyDown) { document.removeEventListener('keydown', fishKeyDown, true); fishKeyDown = null; }
  if (fishKeyUp) { document.removeEventListener('keyup', fishKeyUp, true); fishKeyUp = null; }
}

cast = function () {
  if (!spend(2)) return;
  sound('fish');
  const species = pickFishForZone();
  const buffFish = s.buff?.stat === 'fish' ? s.buff.amount : 0;
  const barH = Math.min(72, 34 + rank(1) * 5 + buffFish * 4);
  const hasTreasure = Math.random() < 0.25 + (s.luck || 0) * 0.06;

  stopFishLoop();
  menu(`Fishing · ${places[s.zone]}`,
    `<p style="margin:4px 0">Hold <b>Space</b> or <b>Click/Hold</b> inside the water to raise the green bar and keep it on the fish!</p>
     <canvas id="fishCanvas" width="320" height="190"></canvas>
     <div id="fishStatus" style="text-align:center;font-weight:bold;margin:4px 0">Hooked something! Keep the bar over the fish...</div>`,
    [['Cancel', () => { stopFishLoop(); fish = 0; }]]);

  fish = 1;
  const fc = $('fishCanvas');
  if (!fc) return;
  const fctx = fc.getContext('2d');
  const colTop = 14, colH = 162, colBot = colTop + colH;
  let barY = colBot - barH - 4, barV = 0, holding = false;
  let fishY = colTop + colH * 0.55, fishTarget = colTop + 30, fishTimer = 0;
  let prog = 0.28, treasY = colTop + 25 + Math.random() * (colH - 50), treasProg = 0, treasGot = false;

  const setHold = v => { holding = v; };
  fc.onpointerdown = e => { e.preventDefault(); setHold(true); };
  fc.onpointerup = () => setHold(false);
  fc.onpointerleave = () => setHold(false);
  fishKeyDown = e => { if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); holding = true; } };
  fishKeyUp = e => { if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); holding = false; } };
  document.addEventListener('keydown', fishKeyDown, true);
  document.addEventListener('keyup', fishKeyUp, true);

  let lastF = performance.now();
  function frame(now) {
    if (!d.open || !fish || !$('fishCanvas')) { stopFishLoop(); return; }
    const dt = Math.min(0.05, (now - lastF) / 1000);
    lastF = now;

    // Bar physics
    barV += (holding ? -520 : 460) * dt;
    barV = Math.max(-240, Math.min(240, barV));
    barY += barV * dt;
    if (barY < colTop) { barY = colTop; barV = 0; }
    if (barY + barH > colBot) { barY = colBot - barH; barV = -barV * 0.35; }

    // Fish AI movement
    fishTimer -= dt;
    if (fishTimer <= 0) {
      fishTimer = 0.35 + Math.random() * (1.2 / species.speed);
      fishTarget = colTop + 10 + Math.random() * (colH - 24);
    }
    const moveRate = 75 * species.speed;
    fishY += Math.sign(fishTarget - fishY) * Math.min(Math.abs(fishTarget - fishY), moveRate * dt);

    // Overlap check
    const inBar = fishY >= barY - 6 && fishY <= barY + barH + 6;
    prog += (inBar ? 0.26 : -0.17) * dt;
    prog = Math.max(0, Math.min(1, prog));

    if (hasTreasure && !treasGot) {
      const inTreas = Math.abs(treasY - (barY + barH / 2)) < barH / 2 + 6;
      if (inTreas) treasProg += 0.55 * dt;
      if (treasProg >= 1) { treasGot = true; sound('heart'); }
    }

    // Draw minigame
    fctx.fillStyle = '#153447';
    fctx.fillRect(0, 0, 320, 190);
    // Water column
    fctx.fillStyle = '#256c8a';
    fctx.fillRect(104, colTop, 42, colH);
    fctx.strokeStyle = '#ffcf73';
    fctx.lineWidth = 3;
    fctx.strokeRect(103, colTop - 1, 44, colH + 2);
    // Catch bar
    fctx.fillStyle = inBar ? '#7be362' : '#4fa658';
    fctx.fillRect(108, barY, 34, barH);
    fctx.fillStyle = '#d7ffba';
    fctx.fillRect(110, barY + 2, 6, barH - 4);
    // Treasure chest
    if (hasTreasure && !treasGot) {
      fctx.fillStyle = '#734128';
      fctx.fillRect(118, treasY - 6, 14, 12);
      fctx.fillStyle = '#ffd54a';
      fctx.fillRect(118, treasY - 2, 14, 3);
      fctx.fillStyle = '#ffe994';
      fctx.fillRect(123, treasY - 1, 4, 4);
    }
    // Fish sprite
    const fx = 125, fy = Math.round(fishY);
    fctx.fillStyle = species.id === 29 ? '#ff596c' : species.id === 28 ? '#ffe261' : '#96e5ff';
    fctx.fillRect(fx - 7, fy - 4, 14, 8);
    fctx.fillRect(fx + 6, fy - 6, 4, 12);
    fctx.fillStyle = '#212233';
    fctx.fillRect(fx - 4, fy - 2, 2, 2);

    // Progress meter
    fctx.fillStyle = '#2c1e26';
    fctx.fillRect(162, colTop, 18, colH);
    const fillH = Math.round(colH * prog);
    fctx.fillStyle = prog > 0.65 ? '#6ee667' : prog > 0.3 ? '#ffd257' : '#eb5757';
    fctx.fillRect(164, colBot - fillH, 14, fillH);

    // Side hints
    fctx.fillStyle = '#ffeec7';
    fctx.font = 'bold 12px system-ui';
    fctx.fillText(inBar ? 'REELING!' : 'KEEP ON FISH', 194, 48);
    fctx.fillStyle = '#99d4e8';
    fctx.font = '11px system-ui';
    fctx.fillText(`Difficulty: ${species.diff}`, 194, 72);
    if (hasTreasure) {
      fctx.fillStyle = treasGot ? '#7be362' : '#ffd54a';
      fctx.fillText(treasGot ? 'Treasure Secured!' : 'Bonus Chest!', 194, 96);
    }

    if (prog >= 1) {
      stopFishLoop();
      fish = 0;
      d.close();
      const cm = Math.round(species.min + Math.random() * (species.max - species.min));
      const rec = s.fishLog[species.id] || { count: 0, maxCm: 0 };
      const isRecord = cm > rec.maxCm;
      rec.count++;
      if (isRecord) rec.maxCm = cm;
      s.fishLog[species.id] = rec;

      const q = rollQuality(1, 0);
      earn(1, 2 + (species.id === 29 ? 4 : 0));
      s.bag[species.id]++;
      awardQualityBonus(species.id, q, wx() * 24 + 12, wy() * 24, '+1 ');
      let extraMsg = '';
      if (treasGot) {
        const loot = [32, 30, 31, 19, 20][Math.floor(Math.random() * 5)];
        s.bag[loot]++;
        extraMsg = ` + Treasure: ${items[loot]}!`;
      }
      sound('reward');
      update(`Caught ${q ? QUALITY_NAMES[q] + ' ' : ''}${species.name} (${cm} cm${isRecord ? ' NEW RECORD!' : ''})!${extraMsg}`);
      return;
    }

    if (prog <= 0) {
      stopFishLoop();
      fish = 0;
      d.close();
      update(`The ${species.name} escaped!`);
      return;
    }
    fishLoopId = requestAnimationFrame(frame);
  }
  fishLoopId = requestAnimationFrame(frame);
};

d.addEventListener('close', () => { stopFishLoop(); fish = 0; });

function anglersLog() {
  const caughtCount = FISH_SPECIES.filter(f => s.fishLog[f.id]?.count > 0).length;
  menu(`Angler’s Log · ${caughtCount}/${FISH_SPECIES.length}`,
    `<p>Catch fish in Bell Farm Pond, Pearl Beach, Lantern Harbor, and Reed Marsh. Some appear only in Rain or certain seasons!</p>
     <div class="fish-grid">${FISH_SPECIES.map(f => {
       const rec = s.fishLog[f.id];
       return `<div class="fish-card ${rec ? '' : 'uncaught'}">
         ${itemGlyph(f.id)}<br>
         <b>${rec ? f.name : '???'}</b><br>
         ${rec ? `Caught: ${rec.count} · Best: ${rec.maxCm} cm` : `Hint: ${f.rain ? 'Rainy days' : f.seasons.map(x => seasons[x]).join('/')}`}
       </div>`;
     }).join('')}</div>`,
    [['Field skills', skillBook]]);
}

const _origSkillBook = skillBook;
skillBook = function () {
  const perks = [
    '+2 coins per crop sold & higher quality chance per rank',
    '+4 coins per fish & wider fishing bar per rank',
    '+2 coins per timber, mushroom or pearl per rank',
    '+3 coins per ore, bar or crystal per rank',
    '+1 attack power per rank'
  ];
  menu('Field skills',
    skillsList.map((v, i) => {
      const r = rank(i);
      return `<section class="skill"><b>${v} · ${r}/5</b><span>${s.xp[i]}${r < 5 ? ' / ' + levels[r + 1] : ''} XP</span><progress max="${levels[r + 1] || 46}" value="${s.xp[i]}"></progress>${perks[i]}</section>`;
    }).join('') + `<p>Current Daily Luck: <b>${luckLabel()}</b></p>`,
    [['Open Angler’s Log', anglersLog]]);
};

// 10. System C: Community Hall 6 Stardew Bundles
function completeBundle(b) {
  s.bundleRewards[b.id] = true;
  if (b.id === 'crops') {
    s.bag[42] += 2;
  } else if (b.id === 'fish') {
    s.built[0] = true;
  } else if (b.id === 'boiler') {
    s.built[1] = true;
  } else if (b.id === 'crafts') {
    s.built[2] = true;
  }
  sound('reward');
  update(`${b.name} complete! ${b.reward}`);
}

projects = function () {
  const doneCount = CC_BUNDLES.filter(b => s.bundleRewards[b.id]).length;
  const html = CC_BUNDLES.map(b => {
    const done = !!s.bundleRewards[b.id];
    const donated = s.bundles[b.id] || [];
    if (b.coins) {
      return `<div class="bundle ${done ? 'done' : ''}">
        <h4><span>${b.name} (${b.room})</span><span>${done ? '✓ Restored' : `${b.coins}g`}</span></h4>
        <small style="color:#5c3a28">${b.reward}</small>
        <div class="bundle-slots">${done ? '<b>Vault Restored!</b>' :
          `<button onclick="donateVault()">Donate ${b.coins} coins</button>`}</div>
      </div>`;
    }
    return `<div class="bundle ${done ? 'done' : ''}">
      <h4><span>${b.name} (${b.room})</span><span>${done ? '✓ Complete' : `${donated.length}/${b.reqs.length}`}</span></h4>
      <small style="color:#5c3a28">${b.reward}</small>
      <div class="bundle-slots">${b.reqs.map(id => {
        const has = donated.includes(id);
        return has
          ? `<button disabled style="background:#85c989">✓ ${items[id]}</button>`
          : `<button onclick="donateBundleItem('${b.id}',${id})">${s.bag[id] ? 'Donate ' : 'Need '}${items[id]} (${s.bag[id]})</button>`;
      }).join('')}</div>
    </div>`;
  }).join('');

  menu(`Cove projects · ${doneCount}/6 Bundles`,
    `<p>Donate items individually to restore Honeybell’s Community Hall. Completing bundles permanently upgrades the valley!</p>${html}`,
    [['Bell tower · ' + s.level + '/3', tower]]);
};

window.donateBundleItem = function (bundleId, itemId) {
  const b = CC_BUNDLES.find(x => x.id === bundleId);
  if (!b) return;
  const donated = s.bundles[bundleId] || [];
  if (donated.includes(itemId)) return;
  if (!s.bag[itemId]) { update(`You need 1 ${items[itemId]} in your backpack!`); return; }
  s.bag[itemId]--;
  donated.push(itemId);
  s.bundles[bundleId] = donated;
  sound('work');
  if (b.reqs.every(id => donated.includes(id))) completeBundle(b);
  else update(`Donated ${items[itemId]} to ${b.name}!`);
  projects();
};

window.donateVault = function () {
  const b = CC_BUNDLES.find(x => x.id === 'vault');
  if (s.bundleRewards.vault) return;
  if (s.g < b.coins) { update(`Need ${b.coins} coins for the Town Vault!`); return; }
  s.g -= b.coins;
  completeBundle(b);
  projects();
};

// 11. System D: Artisan Workshop, Active Machines & Blacksmith Tool Upgrades
const ARTISAN_MACHINES = [
  { key: 'mayo',    name: 'Mayo Machine',   inIds: [7],          outId: 33, desc: 'Turns 1 Egg into Mayonnaise overnight.' },
  { key: 'cheese',  name: 'Cheese Press',   inIds: [16],         outId: 34, desc: 'Turns 1 Milk into Artisan Cheese overnight.' },
  { key: 'loom',    name: 'Loom',           inIds: [17],         outId: 35, desc: 'Turns 1 Wool into Fine Cloth overnight.' },
  { key: 'keg',     name: 'Keg',            inIds: [2, 13, 15],  outId: 36, desc: 'Ferments Berry, Grape, or Starfruit into Wine.' },
  { key: 'jar',     name: 'Preserves Jar',  inIds: [0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 14, 15], outId: 37, desc: 'Turns any crop into Artisan Jam.' },
  { key: 'furnace', name: 'Furnace',        inIds: [30, 31],     outId: null, desc: 'Smelts 2 Iron/Gold Ore into Iron/Gold Bars.' }
];

function collectReadyMachines() {
  let collected = 0;
  const keep = [];
  for (const m of s.machines) {
    if (m.readyDay <= s.day) {
      s.bag[m.outId]++;
      collected++;
    } else {
      keep.push(m);
    }
  }
  s.machines = keep;
  return collected;
}

function blacksmithMenu() {
  const acts = TOOL_META.map(tm => {
    const lv = s.toolLv[tm.key] || 0;
    if (lv >= 3) return [`${tm.name}: Gold (MAX)`, () => blacksmithMenu()];
    const costObj = TOOL_COSTS[lv];
    return [`Upgrade ${tm.name} → ${TOOL_TIERS[lv + 1]} (${costObj.g}g + ${costObj.count} ${costObj.matName})`, () => {
      if (s.g < costObj.g || s.bag[costObj.mat] < costObj.count) {
        update(`Need ${costObj.g} coins & ${costObj.count} ${costObj.matName}!`);
        return;
      }
      s.g -= costObj.g;
      s.bag[costObj.mat] -= costObj.count;
      s.toolLv[tm.key] = lv + 1;
      sound('reward');
      update(`${tm.name} upgraded to ${TOOL_TIERS[lv + 1]} (${tm.desc[lv + 1]})!`);
      blacksmithMenu();
    }];
  });
  acts.push(['Crack Geode · 25 coins', () => crackGeode()]);
  menu('Blacksmith & Tool Upgrades',
    TOOL_META.map(tm => `<div class="ledger"><span><b>${TOOL_TIERS[s.toolLv[tm.key] || 0]} ${tm.name}</b></span><span>${tm.desc[s.toolLv[tm.key] || 0]}</span></div>`).join('') +
    `<p>Geodes in bag: <b>${s.bag[32]}</b></p>`,
    acts);
}

function crackGeode() {
  if (!s.bag[32]) { update('Find Geodes in Echo Caves (Floors 6–15)!'); return; }
  if (s.g < 25) { update('Need 25 coins to crack a Geode.'); return; }
  s.bag[32]--;
  s.g -= 25;
  const roll = Math.random() + (s.luck || 0) * 0.08;
  const prize = roll > 0.85 ? 19 : roll > 0.62 ? 20 : roll > 0.35 ? 31 : 30;
  const qty = prize === 30 || prize === 31 ? 2 : 1;
  s.bag[prize] += qty;
  earn(3, 2);
  sound('reward');
  update(`Cracked Geode! Found ${qty}× ${items[prize]}!`);
}

const _origCraft = craft;
craft = function () {
  const got = collectReadyMachines();
  if (got) sound('reward');
  const actions = [];

  // Load artisan machines
  for (const am of ARTISAN_MACHINES) {
    if (am.key === 'furnace') {
      if (s.bag[30] >= 2) actions.push(['Furnace · Smelt 2 Iron Ore → Iron Bar', () => {
        s.bag[30] -= 2;
        s.machines.push({ key: 'furnace', outId: 38, readyDay: s.day + 1 });
        sound('work'); update('Smelting Iron Bar until morning!'); craft();
      }]);
      if (s.bag[31] >= 2) actions.push(['Furnace · Smelt 2 Gold Ore → Gold Bar', () => {
        s.bag[31] -= 2;
        s.machines.push({ key: 'furnace', outId: 39, readyDay: s.day + 1 });
        sound('work'); update('Smelting Gold Bar until morning!'); craft();
      }]);
    } else {
      const avail = am.inIds.find(id => s.bag[id] > 0);
      if (avail !== undefined) {
        actions.push([`${am.name} · Load ${items[avail]} → ${items[am.outId]}`, () => {
          s.bag[avail]--;
          s.machines.push({ key: am.key, outId: am.outId, readyDay: s.day + 1 });
          sound('work'); update(`${am.name} running overnight!`); craft();
        }]);
      }
    }
  }

  // Farm supplies crafting
  actions.push(['Craft Quality Fertilizer · 1 Timber + 1 Mushroom', () => {
    if (!useGoods([[6, 1], [21, 1]])) return;
    s.bag[40] += 2;
    sound('reward'); update('Crafted 2× Quality Fertilizer!'); craft();
  }]);
  actions.push(['Craft Basic Sprinkler · 2 Copper + 1 Iron Ore', () => {
    if (!useGoods([[5, 2], [30, 1]])) return;
    s.bag[41]++;
    sound('reward'); update('Crafted Basic Sprinkler! Use from Backpack on Bell Farm.'); craft();
  }]);
  actions.push(['Craft Quality Sprinkler · 1 Iron Bar + 1 Gold Bar', () => {
    if (!s.bundleRewards?.crops) { update('Complete the Bloom & Harvest Bundle in Projects first!'); return; }
    if (!useGoods([[38, 1], [39, 1]])) return;
    s.bag[42]++;
    sound('reward'); update('Crafted Quality Sprinkler! Use from Backpack on Bell Farm.'); craft();
  }]);

  actions.push(['Tool Upgrades & Geodes', blacksmithMenu]);
  actions.push(['Classic Machines & Compost', _origCraft]);

  const activeHtml = s.machines.length
    ? `<p><b>Working overnight (${s.machines.length}):</b> ${s.machines.map(m => items[m.outId]).join(', ')}</p>`
    : '';
  menu('Workshop',
    `${got ? `<b>Collected ${got} finished artisan item(s)!</b><br>` : ''}Load Artisan Machines to multiply profits overnight, or craft Sprinklers & Fertilizer.${activeHtml}`,
    actions);
};

// Override Town Workshop ('Copper & Pine') visit to also allow Tool Upgrades & Geodes
const _origVisit = visit;
visit = function (a) {
  if (a.name === 'Workshop' && s.minute >= 420 && s.minute < 1200) {
    menu('Copper & Pine Workshop', 'Tool upgrades, geode cracking, and home improvements.', [
      ['Blacksmith: Upgrade Tools & Geodes', blacksmithMenu],
      ['Improve cottage', upgrade],
      ['Buy materials', () => shop('Workshop', [['Five timber', 45, () => s.bag[6] += 5], ['Three copper', 50, () => s.bag[5] += 3], ['Three Iron Ore', 75, () => s.bag[30] += 3]])]
    ]);
    return;
  }
  return _origVisit(a);
};

// 12. System E: 15-Floor Echo Caves + Elevator + Cave Ore Nodes
spawn = function () {
  const f = s.floor;
  s.mineMax = Math.max(s.mineMax || 1, f);
  const count = 2 + Math.floor(f / 3);
  s.enemies = Array.from({ length: count }, (_, i) => {
    const boss = (f === 5 || f === 10 || f === 15) && i === 0;
    const hp = boss ? 20 + f * 2 : 3 + f + (i % 3);
    return { x: 8 + (i * 2) % 10, y: 2 + (i * 3 + f) % 8, hp, max: hp, type: boss ? 3 : (i + f) % 3 };
  });
  // Spawn mineable ore rocks on empty tiles
  s.oreNodes = [];
  const oreCount = 3 + (f % 3);
  for (let i = 0; i < oreCount; i++) {
    const oxTile = 3 + ((f * 5 + i * 4) % 14);
    const oyTile = 2 + ((f * 3 + i * 3) % 8);
    if (s.enemies.some(e => e.x === oxTile && e.y === oyTile)) continue;
    const oreType = f >= 11 ? (i === 0 ? 32 : 31) : f >= 6 ? 30 : 5;
    s.oreNodes.push({ x: oxTile, y: oyTile, id: oreType });
  }
};

stairs = function () {
  if (s.floor < 15) {
    s.floor++;
    s.mineMax = Math.max(s.mineMax || 1, s.floor);
    go(5);
  } else {
    menu('The Crystal Heart · Floor 15',
      'You conquered all 15 floors of Echo Caves! The Crystal Guardian bows to you.',
      [['Return to farm', () => go(0)], ['Take Elevator to Floor 1', () => { s.floor = 1; go(5); }]]);
  }
};

step = function (x, y) {
  if (x < 0 || x > 19 || y < 0 || y > 11) return;
  const list = s.enemies;
  const e = list.find(o => o.x === x && o.y === y);
  const ore = (s.oreNodes || []).find(o => o.x === x && o.y === y);

  if (!list.length && !ore) return stairs();

  // Mine adjacent ore node
  if (ore && distance(s, ore) <= 1) {
    const pickLv = s.toolLv?.pick || 0;
    const qty = ore.id === 32 ? 1 : 1 + Math.floor(pickLv / 2);
    s.bag[ore.id] += qty;
    earn(3, 2);
    s.oreNodes.splice(s.oreNodes.indexOf(ore), 1);
    sound('work');
    popup(ore.x * 24 + 12, ore.y * 24, `+${qty} ${items[ore.id]}`, ore.id === 31 ? '#ffe052' : '#9ec2e6');
    update(`Mined ${qty}× ${items[ore.id]}!`);
    return;
  }

  function move(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const dirsTry = Math.abs(dx) > Math.abs(dy)
      ? [[Math.sign(dx), 0], [0, Math.sign(dy)]]
      : [[0, Math.sign(dy)], [Math.sign(dx), 0]];
    for (const [u, v] of dirsTry) {
      if ((u || v) && !list.some(o => o.x === a.x + u && o.y === a.y + v) && !(s.oreNodes || []).some(o => o.x === a.x + u && o.y === a.y + v)) {
        a.x += u; a.y += v; break;
      }
    }
  }

  let msg = 'Moved', hurt = 0;
  const atkBuff = s.buff?.stat === 'attack' ? s.buff.amount : 0;
  if (e && distance(s, e) <= 1) {
    const n = 3 + s.charm + rank(4) + atkBuff;
    e.hp -= n;
    msg = `Hit for ${n}`;
    popup(e.x * 24 + 12, e.y * 24 - 8, `-${n}`, '#ff8070');
    if (e.hp <= 0) {
      earn(4, 2);
      list.splice(list.indexOf(e), 1);
      s.bag[20]++;
      if (s.floor >= 6 && Math.random() < 0.35) s.bag[32]++;
      s.g += 10 + s.floor;
      msg = `Defeated! +Crystal +${10 + s.floor}g`;
    }
  } else {
    move(s, { x, y });
  }

  if (!list.length) {
    s.clear = Math.max(s.clear || 0, s.floor);
    s.mineMax = Math.max(s.mineMax || 1, Math.min(15, s.floor + 1));
    s.g += 40 + s.floor * 3;
    sound('reward');
    update(`Floor ${s.floor} cleared! +${40 + s.floor * 3} coins.`);
    return menu(`Floor ${s.floor}/15 cleared`,
      `Crystal ×${s.bag[20]} · HP ${s.hp}/${maxHP()}`,
      [[s.floor === 15 ? 'Claim Victory' : 'Descend to Floor ' + (s.floor + 1), stairs], ['Return to farm', () => go(0)]]);
  }

  for (const o of list) {
    if (distance(s, o) <= 1) hurt += o.type === 3 ? 4 + Math.floor(s.floor / 3) : o.type + 1;
    else move(o, s);
  }
  s.hp -= hurt;
  if (s.hp <= 0) {
    s.hp = 1;
    s.enemies = [];
    go(4);
    return update('Rescued from the caves! Sleep to recover.');
  }
  update(`${msg}${hurt ? ' · Lost ' + hurt + ' HP' : ''} · Click adjacent monster or ore.`);
};

const _origGo = go;
go = function (i) {
  _origGo(i);
  if (i === 5 && !s.enemies.length) {
    spawn();
    update(`Echo Caves · Floor ${s.floor}/15 — Click adjacent monsters to fight or ore rocks to mine!`);
  }
};

function caveElevatorMenu() {
  const floors = [1, 5, 10, 15].filter(f => f === 1 || f <= (s.mineMax || 1));
  if (floors.length <= 1) return go(5);
  menu('Echo Caves Elevator',
    `Deepest floor reached: <b>${s.mineMax || 1}/15</b>. Select a starting floor:`,
    floors.map(f => [`Floor ${f} ${f >= 11 ? '(Gold & Geodes)' : f >= 6 ? '(Iron Ore)' : '(Copper)'}`, () => {
      s.floor = f;
      s.enemies = [];
      go(5);
    }]));
}

// 13. System F: Cottage TV + Expanded Cooking + Daily Luck
function luckLabel() {
  const eff = (s.luck || 0) + (s.buff?.stat === 'luck' ? s.buff.amount : 0);
  if (eff >= 2) return 'Spirits are Showering Blessings!';
  if (eff === 1) return 'Spirits are in Good Humor';
  if (eff === 0) return 'Spirits feel Neutral';
  return 'Spirits are Mildly Perturbed';
}

function watchTV() {
  const tip = LIVING_TIPS[(s.day - 1) % LIVING_TIPS.length];
  menu('Cottage Television',
    `<div class="tv-box">
       <div>📺 <b>Weather Report:</b> Tomorrow will be <b>${forecast()}</b>${s.forecast ? ' (crops watered automatically!)' : ''}.</div><br>
       <div>🔮 <b>Fortune Teller:</b> ${luckLabel()}</div><br>
       <div>🌱 <b>Living Off The Land:</b> ${tip}</div>
     </div>`,
    []);
}

cook = function () {
  if (!s.house) return upgrade();
  const rows = COOK_RECIPES.map(r => {
    const reqText = r.reqs.map(([id, n]) => `${items[id]} ${Math.min(n, s.bag[id])}/${n}`).join(' + ');
    return [`${r.name} (${reqText}) → +${r.hp}HP/+${r.en}EN · ${r.buff.name}`, () => {
      if (!useGoods(r.reqs)) return;
      s.bag[r.out]++;
      sound('reward');
      update(`Cooked ${r.name}! Eat from Backpack or Food menu for ${r.buff.name}.`);
      cook();
    }];
  });
  rows.push(['Eat from Provisions', heal]);
  menu('Cottage Kitchen', 'Cook hearty Stardew dishes that restore Health, Energy, and grant a daily Buff!', rows);
};

// 14. System G: NPC Portraits, Birthdays, Calendar & Visual Hooks
function drawNpcPortrait(canvas, idx) {
  const g = canvas.getContext('2d');
  const old = ctx, oldFace = face, oldT = t;
  ctx = g; face = [0, 1]; t = 350;
  try {
    g.imageSmoothingEnabled = false;
    R(0, 0, 32, 32, '#69aba8');
    R(0, 20, 32, 12, '#99c983');
    human(16, 25, shirts[idx], hair[idx]);
  } finally {
    ctx = old; face = oldFace; t = oldT;
  }
}

const _origFriend = friend;
friend = function (i) {
  const [name, k, early, late, title] = bios[i];
  const [bSeas, bDay] = BIRTHDAYS[i];
  const isBday = season() === bSeas && ((s.day - 1) % 7 + 1) === bDay;
  const add = (amt = 1) => {
    const before = s.friends[i];
    s.friends[i] = Math.min(10, s.friends[i] + amt);
    if (before < 5 && s.friends[i] >= 5) s.g += 50;
  };
  if (!s.talk.includes(i)) { s.talk.push(i); add(1); }
  update(`Visited ${name}${isBday ? ' (Happy Birthday!)' : ''}`);

  let h = s.friends[i], a = [], memory = s.memories[i];
  let line = isBday
    ? `Oh, you remembered my birthday in ${seasons[bSeas]}! Thank you!`
    : memory !== undefined && s.day % 3 === 0 ? bios[i][8 + memory]
    : s.minute < 720 ? early : late;
  if (s.spouse === i) {
    line = ['I left stew in your pack. Come home before the stars fade.', 'I checked the garden this morning. Let’s save one row for flowers.'][s.day % 2];
  }

  if (h >= 2 && memory === undefined) a.push(['★ ' + title, () => scene(i, 0)]);
  if (h >= 7 && memory !== undefined && !s.memories['end' + i]) a.push(['★ ' + title + ' · reunion', () => scene(i, 1)]);
  if (!s.gift.includes(i) && s.bag[k]) {
    a.push([`Give ${items[k]}${isBday ? ' (Birthday +3 ♥!)' : ' (+1 ♥)'}`, () => {
      s.bag[k]--;
      s.gift.push(i);
      add(isBday ? 3 : 1);
      sound('heart');
      friend(i);
    }]);
  }
  if (i < 3 && s.spouse < 0 && h >= 5 && s.date < 0) {
    a.push(['Invite on a date', () => { s.date = i; add(1); update('Dating ' + name); scene(i, 2); }]);
  }
  if (s.spouse < 0 && s.date === i) {
    a.push(['Propose · 10 hearts, home 2, 1 pearl', () => {
      if (h < 10 || s.house < 2 || !s.bag[19]) return update('Reach 10 hearts, upgrade twice and gather a beach pearl.');
      s.bag[19]--; s.spouse = i; go(4);
      Object.assign(people[i], { room: 4, x: 6, y: 7, path: [], rest: 0 });
      scene(i, 3);
    }], ['End relationship', () => { if (confirm('End this relationship?')) { s.date = -1; update('You remain friends.'); } }]);
  }
  if (memory !== undefined) a.push(['Replay memory', () => scene(i, 0, true)]);
  if (s.memories['end' + i]) a.push(['Replay reunion', () => scene(i, 1, true)]);
  if (s.spouse === i) a.push(['Replay wedding', () => scene(i, 3, true)]);
  if (people[i]?.room >= 11 && !homeRoom(people[i].room) && s.zone === people[i].room) {
    a.push(['Shop', () => roomUse({ name: 'Counter' })]);
  }

  const headHtml = `<div class="npc-head">
    <canvas id="npcPort" class="npc-port" width="32" height="32"></canvas>
    <div>
      <b>${name} ♥ ${h}/10</b>${isBday ? ' 🎂 <b>Birthday Today!</b>' : ''}<br>
      <small style="color:#613c2a">Birthday: ${seasons[bSeas]} ${bDay} · Favorite: ${items[k]}</small><br>
      <small style="color:#613c2a">${s.spouse === i ? 'Married' : s.date === i ? 'Dating' : i < 3 ? 'Dates unlock at 5 hearts' : 'Town neighbor'}</small>
    </div>
  </div>`;
  menu(`${name} ♥ ${h}/10`, `${headHtml}<p>${line}</p>`, a);
  const pc = $('npcPort');
  if (pc) drawNpcPortrait(pc, i);
};

// Planner with Birthdays on the 7-day calendar
planner = function () {
  let ready = 0, dry = 0;
  for (const a of Object.values(s.farm)) {
    if (a.age >= days[a.i]) ready++;
    else if (!a.w) dry++;
  }
  const n = (s.day - 1) % 7 + 1;
  const se = season();
  const cal = Array.from({ length: 7 }, (_, i) => {
    const dNum = i + 1;
    const bdays = BIRTHDAYS.map(([bs, bd], idx) => (bs === se && bd === dNum) ? residents[idx] : null).filter(Boolean);
    const mark = [2, 6].includes(i) ? '★Fair' : bdays.length ? '🎂' + bdays[0] : '·';
    return `<div class="${n === dNum ? 'today' : ''} ${bdays.length ? 'bday' : ''}">${dNum}<br><small style="color:inherit">${mark}</small></div>`;
  }).join('');

  menu('Farm planner',
    `<div class="week">${cal}</div>
     <p>${seasons[se]} · Year ${1 + Math.floor((s.day - 1) / 28)} · ${fairName()} on ★ days.<br>
     Tomorrow: <b>${forecast()}</b> · Luck: <b>${luckLabel()}</b> · Featured crop: <b>${crop[se]}</b></p>
     <div class="ledger">${ready} mature · ${dry} dry · ${pending()} coins due</div>`,
    [['Pack overnight sales', shipping], ['Community Hall (Projects)', projects], ...(s.receipt ? [['Last earnings', report]] : []), ['Quest board', quests], ['Rest or advance time', sleepMenu], ['Controls and save files', journal]]);
};

// 15. Override tile(), worldAct(), worldDraw(), paint(), night(), dawn(), hud(), motion(), draw()
const _origTile = tile;
tile = function (X, Y) {
  const a = _origTile(X, Y);
  if (!a) return a;
  if (a.z === 0 && s.sprinklers[a.k]) {
    a.name = s.sprinklers[a.k] === 1 ? 'Basic Sprinkler' : 'Quality Sprinkler';
    a.block = true;
  }
  if (a.z === 4 && a.x === 13 && a.y >= 2 && a.y <= 4) {
    a.name = 'Watch TV';
    a.block = true;
  }
  if (a.z === 5) {
    const ore = (s.oreNodes || []).find(o => o.x === a.x && o.y === a.y);
    if (ore) a.name = `Mine ${items[ore.id]}`;
  }
  return a;
};

const _origWorldAct = worldAct;
worldAct = function (x, y, k) {
  if (s.zone === 2 && x >= 15 && y <= 4) return caveElevatorMenu();
  if (s.zone === 4 && x === 13 && y >= 2 && y <= 4) return watchTV();
  return _origWorldAct(x, y, k);
};

const _origWorldDraw = worldDraw;
worldDraw = function (rand) {
  _origWorldDraw(rand);
  // Cottage TV at x:13, y:3 (312, 62)
  if (s.zone === 4) {
    R(310, 62, 26, 22, ink);
    R(312, 64, 22, 16, '#3b5773');
    R(314, 66, 14, 12, '#73d4e8');
    R(316, 68, 6, 4, '#fff7ba');
    R(317, 56, 2, 6, ink); R(327, 56, 2, 6, ink);
    label(323, 52, 'TV');
  }
  // Echo Caves 15-floor header + ore rocks
  if (s.zone === 5) {
    R(155, 4, 170, 16, '#271e30');
    label(240, 17, `DEPTH ${s.floor} / 15  ·  PWR ${3 + s.charm + rank(4) + (s.buff?.stat === 'attack' ? s.buff.amount : 0)}`);
    for (const o of (s.oreNodes || [])) {
      const oxp = o.x * 24 + 12, oyp = o.y * 24 + 12;
      oval(oxp, oyp + 2, 10, 8, ink);
      oval(oxp, oyp, 9, 7, '#64667a');
      const col = o.id === 31 ? '#ffe052' : o.id === 30 ? '#a8cff0' : o.id === 32 ? '#b89cf2' : '#e07d43';
      R(oxp - 4, oyp - 4, 4, 4, col);
      R(oxp + 1, oyp - 2, 3, 3, col);
    }
  }
};

const _origPaint = paint;
paint = function () {
  _origPaint();
  if (s.zone === 0) {
    // Draw fertilizer sparkles & placed sprinklers on Bell Farm
    for (const k in s.fert) {
      const fxTile = (k % 20) * 24, fyTile = Math.floor(k / 20) * 24;
      R(fxTile + 5, fyTile + 18, 2, 2, '#98e06c');
      R(fxTile + 17, fyTile + 16, 2, 2, '#98e06c');
    }
    for (const k in s.sprinklers) {
      const sx = (k % 20) * 24 + 12, sy = Math.floor(k / 20) * 24 + 12;
      const tier = s.sprinklers[k];
      oval(sx, sy + 2, 7, 5, ink);
      oval(sx, sy, 6, 4, tier === 2 ? '#ffd54a' : '#85c7e6');
      R(sx - 2, sy - 6, 4, 5, '#4b5d73');
      R(sx - 1, sy - 7, 2, 2, '#b9ecff');
    }
    // Draw active Artisan Machines near Workshop
    (s.machines || []).slice(0, 6).forEach((m, idx) => {
      const mx = 176 + idx * 14, my = 80;
      const ready = m.readyDay <= s.day;
      const bob = ready ? Math.sin(t / 180 + idx) * 2 : 0;
      R(mx - 5, my - 7 + bob, 10, 12, ink);
      R(mx - 4, my - 6 + bob, 8, 10, ready ? '#ffd54a' : '#b87644');
      if (ready) label(mx, my - 12 + bob, '!');
    });
  }
};

const _origDawn = dawn;
dawn = function () {
  _origDawn();
  s.buff = null;
  s.luck = [-1, 0, 0, 1, 1, 2][Math.floor(Math.random() * 6)];
};

const _origNight = night;
night = function (show = false) {
  // Greenhouse bundle grows crops an extra night
  if (s.bundleRewards?.artisan) {
    for (const a of Object.values(s.farm)) {
      if (a.w && a.age < days[a.i]) a.age++;
    }
  }
  _origNight(show);
  // Apply sprinklers for the new morning
  for (const k in s.sprinklers) {
    const sx = k % 20, sy = Math.floor(k / 20);
    waterAroundSprinkler(sx, sy, s.sprinklers[k]);
  }
  save();
};

const _origMenu = menu;
menu = function (title, body, actions = []) {
  _origMenu(title, body, actions);
  const lastBtn = d.querySelector('button:last-of-type');
  if (lastBtn && lastBtn.textContent === 'Back to cove') {
    lastBtn.classList.add('back-btn');
  }
};

const _origUpdate = update;
update = function (m) {
  _origUpdate(m);
  if (m) {
    const msgEl = $('msg');
    if (msgEl) {
      msgEl.classList.remove('toast-pop');
      void msgEl.offsetWidth;
      msgEl.classList.add('toast-pop');
    }
  }
  if (s.zone !== 5) {
    const barBtns = $('bar')?.querySelectorAll('button') || [];
    const tierMap = { 2: 'water', 3: 'axe', 4: 'pick', 6: 'hoe' };
    const abbr = ['', 'Cu', 'Fe', 'Au'];
    for (const [slotIdx, key] of Object.entries(tierMap)) {
      const lv = s.toolLv?.[key] || 0;
      const btn = barBtns[+slotIdx];
      if (lv > 0 && btn) {
        const tag = document.createElement('em');
        tag.className = `tier-tag t${lv}`;
        tag.textContent = abbr[lv];
        btn.appendChild(tag);
      }
    }
  }
};

const _origHud = hud;
hud = function () {
  _origHud();
  const maxE = 24 + 8 * s.tools;
  const gauges = $('stats')?.querySelectorAll('.gauge') || [];
  if (gauges[0]) gauges[0].classList.toggle('low', s.e / maxE <= 0.25);
  if (gauges[1]) gauges[1].classList.toggle('low', s.hp / maxHP() <= 0.25);
  const bEl = $('buffs');
  if (bEl) {
    const pills = [];
    if (s.buff) pills.push(`<span class="buff-pill">✨ ${s.buff.name}</span>`);
    if ((s.luck || 0) >= 1) pills.push(`<span class="buff-pill" title="Today’s Fortune: ${luckLabel()}">🍀 +${s.luck} Luck</span>`);
    bEl.innerHTML = pills.join('');
  }
};

const _origMotion = motion;
motion = function (dt) {
  const mult = s.buff?.stat === 'speed' ? 1.28 : 1;
  return _origMotion(dt * mult);
};

const _origDraw = draw;
draw = function (time) {
  _origDraw(time);
  // Render seasonal particles & floating popups on top of world space
  if (!c.width || !c.height) return;
  ctx.save();
  ctx.translate(-left, -topY);
  drawParticles();
  const now = performance.now();
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i];
    const age = now - p.start;
    if (age > 1400) { popups.splice(i, 1); continue; }
    const pyOff = p.y - age * 0.018;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#241821';
    ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(pyOff) + 1);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, Math.round(p.x), Math.round(pyOff));
  }
  ctx.restore();
};

// Boot the game cleanly now that all Stardew upgrades are registered
resetPeople();
snap();
update(s.zone === 0
  ? 'Stardew Edition: Plant → water → sleep! Check TV inside Cottage, Craft machines, Projects for 6 Bundles.'
  : tips[s.zone]);
requestAnimationFrame(draw);
