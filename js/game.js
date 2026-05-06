import { CARD_ART, CARD_TEXT, DECKS, MAP_NODES, REWARD_POOL } from './data.js';
import {
  BattleRoom,
  BossRoom,
  CampfireRoom,
  Enemy,
  FocusSkillCard,
  HeavyAttackCard,
  Hero,
  RewardRoom,
  SkillCard,
  AttackCard,
  UtilityAttackCard,
  EliteEnemy,
} from './models.js';

export class GameState {
  constructor() {
    this.screen = 'splash';
    this.deckChoice = DECKS[0];
    this.hero = null;
    this.enemies = [];
    this.logs = ['The Spire is waiting.'];
    this.phase = 'idle';
    this.mapIndex = 0;
    this.hand = [];
    this.pendingRewards = [];
    this.relics = ['Ashen Sigil'];
    this.draggedCardIndex = null;
    this.dragHoverEnemy = null;
    this.turnCount = 0;
  }

  setDeck(deckId) {
    this.deckChoice = DECKS.find((deck) => deck.id === deckId) ?? DECKS[0];
  }

  startRun() {
    this.hero = new Hero(this.deckChoice);
    this.enemies = [];
    this.logs = [
      `${this.hero.name} begins the climb with the ${this.deckChoice.name} deck.`,
      'Flow: choose a room, fight, take a reward, rest at the campfire, then defeat the boss.',
    ];
    this.screen = 'map';
    this.phase = 'map';
    this.mapIndex = 0;
    this.hand = [];
    this.pendingRewards = [];
    this.relics = ['Ashen Sigil'];
    this.draggedCardIndex = null;
    this.dragHoverEnemy = null;
    this.turnCount = 0;
  }

  get currentNode() {
    return MAP_NODES[this.mapIndex] ?? null;
  }

  get mapDone() {
    return this.mapIndex >= MAP_NODES.length;
  }

  clearDrag() {
    this.draggedCardIndex = null;
    this.dragHoverEnemy = null;
  }

  createCard(name) {
    switch (name) {
      case 'Strike':
        return new AttackCard('Strike', 1, 8, CARD_TEXT.Strike, CARD_ART.Strike);
      case 'Guard':
        return new SkillCard('Guard', 1, 7, CARD_TEXT.Guard, CARD_ART.Guard);
      case 'Rend':
        return new HeavyAttackCard(CARD_ART.Rend);
      case 'Hex Bolt':
        return new AttackCard('Hex Bolt', 1, 10, CARD_TEXT['Hex Bolt'], CARD_ART['Hex Bolt']);
      case 'Meditate':
        return new FocusSkillCard(CARD_ART.Meditate);
      case 'Feint':
        return new UtilityAttackCard(CARD_ART.Feint);
      default:
        return new AttackCard(name, 1, 6, 'Deal 6 damage to an enemy.', CARD_ART.Strike);
    }
  }

  drawHand() {
    const source = [...this.hero.deck];
    this.hand = source.slice(0, 5).map((cardName) => this.createCard(cardName));
    this.hero.resetTurn();
    this.turnCount += 1;
    this.clearDrag();
    this.log(`Turn ${this.turnCount}: draw 5 cards.`);
  }

  nextNode() {
    const node = this.currentNode;
    if (!node) return;

    let room;
    if (node.type === 'battle') {
      room = new BattleRoom(node.id, node.title, [
        new Enemy('Moss Crawler', 28, 9, { x: 0, y: 1 }),
        new EliteEnemy(),
      ]);
    } else if (node.type === 'reward') {
      room = new RewardRoom(node.id, node.title, REWARD_POOL.slice(0, 3));
    } else if (node.type === 'campfire') {
      room = new CampfireRoom(node.id, node.title);
    } else {
      room = new BossRoom(node.id, node.title);
    }

    this.screen = node.type === 'reward' ? 'reward' : node.type === 'campfire' ? 'campfire' : 'battle';
    this.log(room.enter(this));
  }

  playCard(index, enemyIndex = 0) {
    const card = this.hand[index];
    if (!card || this.phase !== 'battle') return;
    if (!card.canPlay(this.hero)) {
      this.log(`Not enough energy for ${card.name}.`);
      this.clearDrag();
      return;
    }

    if (card.targeting === 'enemy') {
      const target = this.enemies[enemyIndex];
      if (!target || !target.alive) {
        this.log(`${card.name} needs a valid enemy target.`);
        this.clearDrag();
        return;
      }
    }

    card.play(this, enemyIndex);
    this.hand.splice(index, 1);
    this.enemies = this.enemies.filter((enemy) => enemy.alive);
    this.clearDrag();

    if (this.enemies.length === 0) {
      this.log('The room is clear. The path upward opens.');
      this.mapIndex += 1;
      if (this.mapDone) {
        this.screen = 'win';
        this.phase = 'win';
      } else {
        this.screen = 'map';
        this.phase = 'map';
      }
      return;
    }

    if (this.hero.energy <= 0) {
      this.log('No Energy left. End your turn to let the enemies act.');
    } else {
      this.log(`Your turn continues. ${this.hero.energy} Energy remaining.`);
    }
  }

  enemyTurn() {
    this.hero.block = Math.max(0, this.hero.block);
    for (const enemy of this.enemies) {
      const intent = enemy.chooseIntent();
      this.log(intent.text);
      const dealt = this.hero.takeDamage(enemy.attackPower);
      this.log(`${enemy.name} hits ${this.hero.name} for ${dealt} damage.`);
    }
    if (!this.hero.alive) {
      this.screen = 'lose';
      this.phase = 'lose';
      return;
    }
    this.drawHand();
  }

  endTurn() {
    if (this.phase !== 'battle') return;
    this.clearDrag();
    this.log('You end your turn.');
    this.enemyTurn();
  }

  pickReward(cardName) {
    this.hero.deck.push(cardName);
    this.relics.push(`Echo of ${cardName}`);
    this.log(`${cardName} was added to your deck.`);
    this.pendingRewards = [];
    this.mapIndex += 1;
    this.screen = this.mapDone ? 'win' : 'map';
    this.phase = this.mapDone ? 'win' : 'map';
  }

  campfire(action) {
    if (action === 'rest') {
      this.hero.heal(18);
      this.log('You rest and recover 18 HP.');
    } else {
      this.hero.maxHealth += 4;
      this.hero.health += 4;
      this.log('You forge your resolve. Max HP increases by 4.');
    }
    this.mapIndex += 1;
    this.screen = this.mapDone ? 'win' : 'map';
    this.phase = this.mapDone ? 'win' : 'map';
  }

  log(message) {
    this.logs.unshift(message);
    this.logs = this.logs.slice(0, 18);
  }
}
