export const DECKS = [
  {
    id: 'ember',
    name: 'Ember Vow',
    title: 'Balanced Blade',
    flavor: 'Reliable attacks, solid defense, and a clean heavy finisher.',
    cards: ['Strike', 'Strike', 'Guard', 'Guard', 'Rend'],
  },
  {
    id: 'shade',
    name: 'Shade Bloom',
    title: 'Spell Tempo',
    flavor: 'Smooth spell damage, slippery defense, and flexible turns.',
    cards: ['Strike', 'Guard', 'Feint', 'Hex Bolt', 'Meditate'],
  },
  {
    id: 'storm',
    name: 'Storm Sigil',
    title: 'Aether Cycle',
    flavor: 'A hybrid list built around rhythm, energy, and pressure.',
    cards: ['Strike', 'Strike', 'Guard', 'Meditate', 'Hex Bolt'],
  },
];

export const MAP_NODES = [
  { id: 1, type: 'battle', title: 'Faded Gate' },
  { id: 2, type: 'reward', title: 'Forgotten Cache' },
  { id: 3, type: 'campfire', title: 'Ashen Camp' },
  { id: 4, type: 'battle', title: 'Lantern Watch' },
  { id: 5, type: 'reward', title: 'Relic Draft' },
  { id: 6, type: 'boss', title: 'Spire Summit' },
];

export const REWARD_POOL = ['Rend', 'Hex Bolt', 'Feint', 'Guard', 'Meditate'];

export const CARD_ART = {
  Strike: './assets/cards/strike.jpg',
  Guard: './assets/cards/guard.png',
  Rend: './assets/cards/rend.png',
  'Hex Bolt': './assets/cards/hexbolt.png',
  Meditate: './assets/cards/meditate.jpg',
  Feint: './assets/cards/strike.jpg',
};

export const CARD_TEXT = {
  Strike: 'Deal 8 damage to an enemy.',
  Guard: 'Gain 7 Block.',
  Rend: 'Deal 16 damage to an enemy.',
  'Hex Bolt': 'Deal 10 damage to an enemy.',
  Meditate: 'Gain 5 Block. Gain 1 Energy.',
  Feint: 'Deal 7 damage. Gain 4 Block.',
};

export const SCENES = {
  splash: './assets/scenes/title.jpg',
  map: './assets/scenes/map.jpg',
  battle: './assets/scenes/battle.jpg',
};
