// Card, hero, relic and enemy data for MOONSOUP. Pure data: the rules that
// play these live in combat.js, the pictures that draw them live in art.js.

export const FLAVOURS = {
  spicy: { label: 'SPICY', color: '#e63b2e' },
  sour: { label: 'SOUR', color: '#7fae1d' },
  sweet: { label: 'SWEET', color: '#e2549e' },
  umami: { label: 'UMAMI', color: '#8a5a2b' },
  fresh: { label: 'FRESH', color: '#149e8c' },
};

// art names a little drawn icon in art.js. dmg is per hit; chain bonus and
// Tender are added by combat.js, and the forecast shows the final number.
export const CARDS = [
  // --- spicy: burn fast, chain hard ---
  { id: 'chili-kick', name: 'Chili Kick', cost: 1, flav: 'spicy', type: 'Attack', rarity: 'common', art: 'chili', dmg: 7, text: 'Deal <b>7</b> damage.' },
  { id: 'pepper-jab', name: 'Pepper Jab', cost: 0, flav: 'spicy', type: 'Attack', rarity: 'common', art: 'pepper', dmg: 4, text: 'Deal <b>4</b> damage. Free heat!' },
  { id: 'sichuan-slap', name: 'Sichuan Slap', cost: 1, flav: 'spicy', type: 'Attack', rarity: 'common', art: 'slap', dmg: 5, simmer: 3, text: 'Deal <b>5</b>. Apply <b>3 Simmer</b>.' },
  { id: 'ember-oil', name: 'Ember Oil', cost: 1, flav: 'spicy', type: 'Skill', rarity: 'common', art: 'oil', simmer: 5, text: 'Apply <b>5 Simmer</b>. It keeps cooking.' },
  { id: 'double-fry', name: 'Double Fry', cost: 1, flav: 'spicy', type: 'Attack', rarity: 'uncommon', art: 'pan', dmg: 4, hits: 2, text: 'Deal <b>4</b> damage <b>twice</b>.' },
  { id: 'volcano-pot', name: 'Volcano Pot', cost: 2, flav: 'spicy', type: 'Attack', rarity: 'uncommon', art: 'volcano', dmg: 9, aoe: true, text: 'Deal <b>9</b> to <b>ALL</b> enemies.' },
  { id: 'ghost-pepper', name: 'Ghost Pepper', cost: 2, flav: 'spicy', type: 'Attack', rarity: 'rare', art: 'ghost', dmg: 16, simmer: 4, exhaust: true, text: 'Deal <b>16</b>, <b>4 Simmer</b>. Exhaust.' },
  { id: 'heat-wave', name: 'Heat Wave', cost: 1, flav: 'spicy', type: 'Power', rarity: 'uncommon', art: 'wave', strength: 2, text: 'Gain <b>2 Spice</b> (all attacks +2).' },
  { id: 'chain-of-fire', name: 'Chain of Fire', cost: 1, flav: 'spicy', type: 'Attack', rarity: 'rare', art: 'chain', dmg: 6, chainGain: 2, text: 'Deal <b>6</b>. <b>+2 Flavour Chain</b> now.' },
  // --- sour: tenderize and draw ---
  { id: 'lime-splash', name: 'Lime Splash', cost: 1, flav: 'sour', type: 'Attack', rarity: 'common', art: 'lime', dmg: 5, tender: 2, text: 'Deal <b>5</b>. Apply <b>2 Tender</b>.' },
  { id: 'vinegar-veil', name: 'Vinegar Veil', cost: 1, flav: 'sour', type: 'Skill', rarity: 'common', art: 'veil', block: 8, tender: 1, aoe: true, text: 'Gain <b>8 Block</b>. <b>1 Tender</b> to ALL.' },
  { id: 'pickle-parry', name: 'Pickle Parry', cost: 1, flav: 'sour', type: 'Skill', rarity: 'common', art: 'pickle', block: 10, text: 'Gain <b>10 Block</b>.' },
  { id: 'tamarind-toss', name: 'Tamarind Toss', cost: 1, flav: 'sour', type: 'Attack', rarity: 'common', art: 'toss', dmg: 8, text: 'Deal <b>8</b> damage.' },
  { id: 'yuzu-spark', name: 'Yuzu Spark', cost: 0, flav: 'sour', type: 'Skill', rarity: 'uncommon', art: 'yuzu', draw: 1, tender: 1, text: 'Draw <b>1</b>. Apply <b>1 Tender</b>.' },
  { id: 'acid-rain-soup', name: 'Acid Rain Soup', cost: 2, flav: 'sour', type: 'Attack', rarity: 'uncommon', art: 'rain', dmg: 7, tender: 2, aoe: true, text: 'Deal <b>7</b> + <b>2 Tender</b> to ALL.' },
  { id: 'sour-surge', name: 'Sour Surge', cost: 1, flav: 'sour', type: 'Skill', rarity: 'uncommon', art: 'surge', energy: 1, draw: 1, text: 'Gain <b>1 Ladle</b>. Draw <b>1</b>.' },
  { id: 'citrus-crown', name: 'Citrus Crown', cost: 2, flav: 'sour', type: 'Power', rarity: 'rare', art: 'crown', tenderAll: 3, draw: 2, text: '<b>3 Tender</b> to ALL. Draw <b>2</b>.' },
  // --- sweet: heal, block, grow ---
  { id: 'honey-glaze', name: 'Honey Glaze', cost: 1, flav: 'sweet', type: 'Skill', rarity: 'common', art: 'honey', block: 7, heal: 2, text: 'Gain <b>7 Block</b>. Heal <b>2</b>.' },
  { id: 'mochi-mend', name: 'Mochi Mend', cost: 1, flav: 'sweet', type: 'Skill', rarity: 'common', art: 'mochi', heal: 6, exhaust: true, text: 'Heal <b>6</b>. Exhaust.' },
  { id: 'caramel-crack', name: 'Caramel Crack', cost: 1, flav: 'sweet', type: 'Attack', rarity: 'common', art: 'caramel', dmg: 9, text: 'Deal <b>9</b> damage.' },
  { id: 'sugar-rush', name: 'Sugar Rush', cost: 0, flav: 'sweet', type: 'Skill', rarity: 'uncommon', art: 'sugar', energy: 1, exhaust: true, text: 'Gain <b>1 Ladle</b>. Exhaust.' },
  { id: 'plum-punch', name: 'Plum Punch', cost: 1, flav: 'sweet', type: 'Attack', rarity: 'common', art: 'plum', dmg: 6, draw: 1, text: 'Deal <b>6</b>. Draw <b>1</b>.' },
  { id: 'golden-syrup', name: 'Golden Syrup', cost: 2, flav: 'sweet', type: 'Skill', rarity: 'uncommon', art: 'syrup', block: 14, heal: 4, text: 'Gain <b>14 Block</b>. Heal <b>4</b>.' },
  { id: 'moon-cake', name: 'Moon Cake', cost: 2, flav: 'sweet', type: 'Power', rarity: 'rare', art: 'cake', strength: 1, heal: 8, text: 'Gain <b>1 Spice</b>. Heal <b>8</b>.' },
  { id: 'candied-ginger', name: 'Candied Ginger', cost: 1, flav: 'sweet', type: 'Attack', rarity: 'uncommon', art: 'ginger', dmg: 5, hits: 2, text: 'Deal <b>5</b> damage <b>twice</b>.' },
  // --- umami: heavy, sturdy ---
  { id: 'miso-shield', name: 'Miso Shield', cost: 1, flav: 'umami', type: 'Skill', rarity: 'common', art: 'miso', block: 11, text: 'Gain <b>11 Block</b>.' },
  { id: 'noodle-lash', name: 'Noodle Lash', cost: 1, flav: 'umami', type: 'Attack', rarity: 'common', art: 'noodle', dmg: 8, text: 'Deal <b>8</b> damage.' },
  { id: 'broth-surge', name: 'Broth Surge', cost: 1, flav: 'umami', type: 'Skill', rarity: 'common', art: 'broth', draw: 2, text: 'Draw <b>2</b> cards.' },
  { id: 'mushroom-wall', name: 'Mushroom Wall', cost: 2, flav: 'umami', type: 'Skill', rarity: 'uncommon', art: 'mushroom', block: 18, text: 'Gain <b>18 Block</b>.' },
  { id: 'soy-slam', name: 'Soy Slam', cost: 2, flav: 'umami', type: 'Attack', rarity: 'uncommon', art: 'soy', dmg: 15, text: 'Deal <b>15</b> damage.' },
  { id: 'star-anise', name: 'Star Anise', cost: 1, flav: 'umami', type: 'Power', rarity: 'uncommon', art: 'anise', strength: 1, block: 6, text: 'Gain <b>1 Spice</b> and <b>6 Block</b>.' },
  { id: 'dashi-depths', name: 'Dashi Depths', cost: 2, flav: 'umami', type: 'Skill', rarity: 'rare', art: 'dashi', draw: 3, energy: 1, text: 'Draw <b>3</b>. Gain <b>1 Ladle</b>.' },
  { id: 'truffle-bomb', name: 'Truffle Bomb', cost: 3, flav: 'umami', type: 'Attack', rarity: 'rare', art: 'truffle', dmg: 24, aoe: true, exhaust: true, text: 'Deal <b>24</b> to ALL. Exhaust.' },
  // --- fresh: tempo and tricks ---
  { id: 'herb-dart', name: 'Herb Dart', cost: 0, flav: 'fresh', type: 'Attack', rarity: 'common', art: 'herb', dmg: 3, draw: 1, text: 'Deal <b>3</b>. Draw <b>1</b>.' },
  { id: 'mint-mist', name: 'Mint Mist', cost: 1, flav: 'fresh', type: 'Skill', rarity: 'common', art: 'mint', block: 6, weak: 2, aoe: true, text: '<b>6 Block</b>. ALL enemies <b>Weak 2</b>.' },
  { id: 'basil-blade', name: 'Basil Blade', cost: 1, flav: 'fresh', type: 'Attack', rarity: 'common', art: 'basil', dmg: 7, text: 'Deal <b>7</b> damage.' },
  { id: 'spring-rolls', name: 'Spring Rolls', cost: 1, flav: 'fresh', type: 'Attack', rarity: 'uncommon', art: 'rolls', dmg: 3, hits: 3, text: 'Deal <b>3</b> damage <b>3 times</b>.' },
  { id: 'garden-guard', name: 'Garden Guard', cost: 1, flav: 'fresh', type: 'Skill', rarity: 'common', art: 'garden', block: 9, draw: 1, text: 'Gain <b>9 Block</b>. Draw <b>1</b>.' },
  { id: 'dew-drop', name: 'Dew Drop', cost: 0, flav: 'fresh', type: 'Skill', rarity: 'uncommon', art: 'dew', block: 5, text: 'Gain <b>5 Block</b>.' },
  { id: 'wind-whisk', name: 'Wind Whisk', cost: 1, flav: 'fresh', type: 'Skill', rarity: 'uncommon', art: 'whisk', draw: 2, chainGain: 1, text: 'Draw <b>2</b>. <b>+1 Flavour Chain</b>.' },
  { id: 'jade-feast', name: 'Jade Feast', cost: 3, flav: 'fresh', type: 'Attack', rarity: 'rare', art: 'jade', dmg: 12, heal: 6, draw: 1, text: 'Deal <b>12</b>. Heal <b>6</b>. Draw <b>1</b>.' },
  // --- signature rares ---
  { id: 'midnight-ramen', name: 'Midnight Ramen', cost: 2, flav: 'umami', type: 'Attack', rarity: 'rare', art: 'ramen', dmg: 11, draw: 2, text: 'Deal <b>11</b>. Draw <b>2</b>.' },
  { id: 'comet-soup', name: 'Comet Soup', cost: 2, flav: 'spicy', type: 'Attack', rarity: 'rare', art: 'comet', dmg: 13, chainGain: 1, text: 'Deal <b>13</b>. <b>+1 Flavour Chain</b>.' },
  { id: 'full-moon-feast', name: 'Full-Moon Feast', cost: 3, flav: 'sweet', type: 'Power', rarity: 'rare', art: 'feast', strength: 3, block: 10, exhaust: true, text: 'Gain <b>3 Spice</b>, <b>10 Block</b>. Exhaust.' },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);

export const HEROES = [
  {
    id: 'miso-witch', name: 'Miso the Witch-Chef', role: 'BALANCED BROTH', hp: 72, energy: 3, hat: '#7b2ff7', coat: '#3b2478',
    passive: '<b>Simmering Pot:</b> start every fight with <b>6 Block</b>. Steady, forgiving, deeply savoury.',
    deck: ['noodle-lash', 'noodle-lash', 'noodle-lash', 'miso-shield', 'miso-shield', 'miso-shield', 'broth-surge', 'chili-kick', 'lime-splash', 'honey-glaze'],
  },
  {
    id: 'chili-rogue', name: 'Rin the Chili Rogue', role: 'CHAIN DANCER', hp: 62, energy: 3, hat: '#e63b2e', coat: '#7a1630',
    passive: '<b>Hot Streak:</b> your Flavour Chain starts at <b>x2</b> every turn. Match flavours, melt faces.',
    deck: ['chili-kick', 'chili-kick', 'chili-kick', 'pepper-jab', 'pepper-jab', 'sichuan-slap', 'pickle-parry', 'pickle-parry', 'herb-dart', 'plum-punch'],
  },
  {
    id: 'grandma-plum', name: 'Grandma Plum', role: 'SWEET FORTRESS', hp: 84, energy: 3, hat: '#e2549e', coat: '#5c2340',
    passive: '<b>Second Helping:</b> heal <b>4 HP</b> after every fight. Nobody leaves her stall hungry.',
    deck: ['caramel-crack', 'caramel-crack', 'honey-glaze', 'honey-glaze', 'honey-glaze', 'mochi-mend', 'miso-shield', 'miso-shield', 'tamarind-toss', 'garden-guard'],
  },
];

export const RELICS = [
  { id: 'brass-ladle', name: 'Brass Ladle', art: 'ladle', text: '+1 Ladle every turn.' },
  { id: 'lucky-chopsticks', name: 'Lucky Chopsticks', art: 'sticks', text: 'Draw +1 card each turn.' },
  { id: 'iron-wok', name: 'Iron Wok', art: 'wok', text: 'Start fights with 10 Block.' },
  { id: 'chili-charm', name: 'Chili Charm', art: 'chili', text: 'Chain bonus +1 damage.' },
  { id: 'moon-coin', name: 'Moon Coin', art: 'coin', text: 'Earn 40% more gold.' },
  { id: 'ginger-root', name: 'Ginger Root', art: 'ginger', text: 'Heal 3 HP after each fight.' },
  { id: 'paper-umbrella', name: 'Paper Umbrella', art: 'umbrella', text: 'First hit each fight is halved.' },
  { id: 'star-salt', name: 'Star Salt', art: 'salt', text: '+1 Spice in every fight.' },
  { id: 'bottomless-bowl', name: 'Bottomless Bowl', art: 'bowl', text: '+12 Max HP, heal 12.' },
  { id: 'fox-mask', name: 'Fox Mask', art: 'mask', text: 'Enemies start with 1 Tender.' },
  { id: 'steam-spirit', name: 'Steam Spirit', art: 'steam', text: 'Simmer ticks +2 damage.' },
  { id: 'golden-spoon', name: 'Golden Spoon', art: 'spoon', text: 'Shop prices 25% off.' },
];

export const ENEMIES = {
  'dumpling-ghost': { name: 'Dumpling Ghost', hp: 34, hue: '#f3eaff', accent: '#b06bff', kind: 'dumpling',
    moves: [{ k: 'atk', v: 8 }, { k: 'atk', v: 10 }, { k: 'def', v: 8 }] },
  'lantern-imp': { name: 'Lantern Imp', hp: 28, hue: '#ffb03a', accent: '#e63b2e', kind: 'lantern',
    moves: [{ k: 'atk', v: 7 }, { k: 'steal', v: 1 }, { k: 'atk', v: 11 }] },
  'noodle-serpent': { name: 'Noodle Serpent', hp: 44, hue: '#ffd76a', accent: '#149e8c', kind: 'serpent',
    moves: [{ k: 'atk', v: 9 }, { k: 'buf', v: 2 }, { k: 'atk', v: 13 }] },
  'teapot-tanuki': { name: 'Teapot Tanuki', hp: 40, hue: '#c98a5a', accent: '#5c3a1e', kind: 'tanuki',
    moves: [{ k: 'def', v: 10 }, { k: 'atk', v: 9 }, { k: 'summon', v: 1 }] },
  'moth-madam': { name: 'Moth Madam', hp: 38, hue: '#ffb3d9', accent: '#7b2ff7', kind: 'moth',
    moves: [{ k: 'atk', v: 8 }, { k: 'tender', v: 2 }, { k: 'atk', v: 12 }] },
  'crab-cook': { name: 'Crab Cook', hp: 58, hue: '#ff7b5c', accent: '#a81e00', kind: 'crab',
    moves: [{ k: 'atk', v: 12 }, { k: 'def', v: 12 }, { k: 'atk', v: 15 }] },
  'foxfire-vendor': { name: 'Foxfire Vendor', hp: 52, hue: '#7fe3ff', accent: '#2456c8', kind: 'fox',
    moves: [{ k: 'steal', v: 1 }, { k: 'atk', v: 11 }, { k: 'buf', v: 2 }, { k: 'atk', v: 14 }] },
  'stone-lion': { name: 'Stone Lion', hp: 74, hue: '#b8c4d8', accent: '#3b4a63', kind: 'lion',
    moves: [{ k: 'def', v: 14 }, { k: 'atk', v: 14 }, { k: 'atk', v: 18 }] },
  'hungry-moon': { name: 'The Hungry Moon', hp: 165, hue: '#ffe9a8', accent: '#b3541e', kind: 'moon', boss: true,
    moves: [{ k: 'atk', v: 13 }, { k: 'summon', v: 1 }, { k: 'atk', v: 16 }, { k: 'steal', v: 1 }],
    phase2Moves: [{ k: 'atk', v: 18 }, { k: 'buf', v: 3 }, { k: 'atk', v: 22 }, { k: 'tender', v: 2 }] },
};
