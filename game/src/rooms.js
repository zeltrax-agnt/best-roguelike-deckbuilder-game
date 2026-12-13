// Non-combat rooms: the fox's shop, quiet rest stalls, strange events and
// treasure. Each returns the screen name the run should show next.
import { cardById } from './cards.js';
import { draftCards, earnGold, gainRelic, heal, unownedRelic } from './state.js';
import { pick, randInt } from './rng.js';

const PRICE = { common: 45, uncommon: 75, rare: 130 };

export function openShop(state) {
  const discount = state.relics.includes('golden-spoon') ? 0.75 : 1;
  state.shop = {
    cards: draftCards(state, 3).map((id) => ({
      id,
      price: Math.round(PRICE[cardById(id).rarity] * discount),
      sold: false,
    })),
    relic: unownedRelic(state),
    relicPrice: Math.round(150 * discount),
    healPrice: Math.round(35 * discount),
    removePrice: Math.round(60 * discount),
    removing: false,
  };
  state.screen = 'shop';
}

export function openRest(state) {
  state.restUpgrading = false;
  state.screen = 'rest';
}

const EVENTS = [
  {
    title: 'THE WISHING WOK',
    body: 'A wok the size of a boat bubbles with starlight. A sign reads: toss a coin, make a wish, no refunds.',
    choices: [
      { label: 'Toss 30 gold and wish for strength', run: (s) => {
        if (s.gold < 30) return 'Your pockets are too light. The wok sighs.';
        s.gold -= 30;
        const id = draftCards(s, 1)[0];
        s.deck.push({ id, up: true });
        return `The wok burps up an upgraded ${cardById(id).name}!`;
      } },
      { label: 'Drink straight from the wok', run: (s) => {
        if (s.rng() < 0.6) { heal(s, 14); return 'It tastes like childhood. Heal 14 HP.'; }
        s.hp = Math.max(1, s.hp - 8);
        return 'It tastes like regret and chili. Lose 8 HP.';
      } },
      { label: 'Walk away, dignity intact', run: () => 'The wok winks. You keep walking.' },
    ],
  },
  {
    title: 'A CAT WITH A MENU',
    body: 'A black cat in a tiny apron slides you a menu with one item: "??? — market price".',
    choices: [
      { label: 'Order the ???', run: (s) => {
        const r = s.rng();
        if (r < 0.4) { const g = earnGold(s, 70); return `It was gold soup. Somehow. +${g} gold.`; }
        if (r < 0.75) { heal(s, 18); return 'The best soup of your life. Heal 18 HP.'; }
        s.hp = Math.max(1, s.hp - 10);
        return 'It bites back. Lose 10 HP.';
      } },
      { label: 'Tip the cat 20 gold', run: (s) => {
        if (s.gold < 20) return 'The cat judges your empty purse.';
        s.gold -= 20;
        const relic = unownedRelic(s);
        gainRelic(s, relic);
        return relic ? 'The cat produces a relic from nowhere. Cats, man.' : 'The cat purrs. That is the whole reward.';
      } },
      { label: 'Pretend you cannot read', run: () => 'The cat pretends you do not exist. Fair.' },
    ],
  },
  {
    title: 'THE DICE STALL',
    body: 'A one-eyed spirit shakes a cup of bone dice. "Double or nothing, chef. The street loves a gambler."',
    choices: [
      { label: 'Bet 40 gold', run: (s) => {
        if (s.gold < 40) return 'Not enough gold to gamble. The spirit shrugs.';
        s.gold -= 40;
        if (s.rng() < 0.5) { const g = earnGold(s, 95); return `Snake eyes for him, gold for you: +${g}.`; }
        return 'The dice hate you tonight. -40 gold.';
      } },
      { label: 'Bet a card from your deck', run: (s) => {
        if (s.rng() < 0.55) {
          const id = draftCards(s, 1)[0];
          s.deck.push({ id, up: false });
          return `You win a ${cardById(id).name}!`;
        }
        const i = randInt(s.rng, 0, s.deck.length - 1);
        const [lost] = s.deck.splice(i, 1);
        return `You lose your ${cardById(lost.id).name}. The spirit eats it.`;
      } },
      { label: 'No gambling on an empty stomach', run: () => 'Wise. The spirit respects it, barely.' },
    ],
  },
  {
    title: 'STEAM BATH SPIRITS',
    body: 'Round little spirits bob in a giant bamboo steamer, waving you in. It smells like ginger and safety.',
    choices: [
      { label: 'Soak and recover', run: (s) => { heal(s, 22); return 'You emerge pink and powerful. Heal 22 HP.'; } },
      { label: 'Trade recipes with the spirits', run: (s) => {
        const up = s.deck.filter((d) => !d.up);
        if (!up.length) return 'Your recipes are already perfect.';
        pick(s.rng, up).up = true;
        return 'One of your recipes is now legendary (upgraded).';
      } },
      { label: 'Keep climbing', run: () => 'The spirits wave tiny towels goodbye.' },
    ],
  },
];

export function openEvent(state) {
  const base = pick(state.rng, EVENTS);
  state.event = { ...base, result: '' };
  state.screen = 'event';
}

export function openTreasure(state) {
  const relic = unownedRelic(state);
  gainRelic(state, relic);
  const gold = earnGold(state, randInt(state.rng, 25, 45));
  state.event = {
    title: 'A FORGOTTEN LUNCHBOX',
    body: 'Someone left a lacquered lunchbox under a lantern, still warm.',
    choices: [],
    result: relic
      ? `Inside: a relic and ${gold} gold. The street provides.`
      : `Inside: ${gold} gold and a very good pickle.`,
  };
  state.screen = 'event';
}
