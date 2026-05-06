export class Entity {
  constructor(name, maxHealth, sprite = { x: 0, y: 0 }) {
    this.name = name;
    this.maxHealth = maxHealth;
    this.health = maxHealth;
    this.sprite = sprite;
  }

  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount);
    return amount;
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  get alive() {
    return this.health > 0;
  }
}

export class Combatant extends Entity {
  constructor(name, maxHealth, energy = 3, sprite) {
    super(name, maxHealth, sprite);
    this.energy = energy;
    this.block = 0;
  }

  gainBlock(amount) {
    this.block += amount;
  }

  resetTurn() {
    this.energy = 3;
    this.block = 0;
  }

  takeDamage(amount) {
    const soaked = Math.min(this.block, amount);
    this.block -= soaked;
    return super.takeDamage(amount - soaked);
  }
}

export class Hero extends Combatant {
  constructor(deckMeta) {
    super('Spirebound', 72, 3, { x: 0, y: 0 });
    this.deckMeta = deckMeta;
    this.deck = [...deckMeta.cards];
  }

  resetTurn() {
    super.resetTurn();
    this.energy = 3;
  }
}

export class Enemy extends Combatant {
  constructor(name, maxHealth, attackPower, sprite) {
    super(name, maxHealth, 0, sprite);
    this.attackPower = attackPower;
  }

  chooseIntent() {
    return {
      icon: '⚔',
      text: `${this.name} prepares to attack for ${this.attackPower}.`,
    };
  }
}

export class EliteEnemy extends Enemy {
  constructor() {
    super('Lantern Fiend', 38, 12, { x: 4, y: 1 });
  }

  chooseIntent() {
    return {
      icon: '✦',
      text: `${this.name} winds up a brutal strike for ${this.attackPower}.`,
    };
  }
}

export class BossEnemy extends Enemy {
  constructor() {
    super('Bound Warden', 88, 16, { x: 6, y: 0 });
  }

  chooseIntent() {
    return {
      icon: '☄',
      text: `${this.name} channels the tower and attacks for ${this.attackPower}.`,
    };
  }
}

export class Card {
  constructor(name, cost, description, art, type = 'Skill') {
    this.name = name;
    this.cost = cost;
    this.description = description;
    this.art = art;
    this.type = type;
    this.targeting = type === 'Attack' ? 'enemy' : 'self';
  }

  canPlay(hero) {
    return hero.energy >= this.cost;
  }

  play() {
    throw new Error('play() must be overridden.');
  }
}

export class AttackCard extends Card {
  constructor(name, cost, damage, description, art) {
    super(name, cost, description ?? `Deal ${damage} damage to an enemy.`, art, 'Attack');
    this.damage = damage;
  }

  play(game, enemyIndex = 0) {
    const target = game.enemies[enemyIndex];
    if (!target || !target.alive) return;
    game.hero.energy -= this.cost;
    const dealt = target.takeDamage(this.damage);
    game.log(`${game.hero.name} uses ${this.name} and deals ${dealt} damage to ${target.name}.`);
  }
}

export class SkillCard extends Card {
  constructor(name, cost, block, description, art) {
    super(name, cost, description ?? `Gain ${block} Block.`, art, 'Skill');
    this.block = block;
  }

  play(game) {
    game.hero.energy -= this.cost;
    game.hero.gainBlock(this.block);
    game.log(`${game.hero.name} uses ${this.name} and gains ${this.block} Block.`);
  }
}

export class HeavyAttackCard extends AttackCard {
  constructor(art) {
    super('Rend', 2, 16, 'Deal 16 damage to an enemy.', art);
  }

  play(game, enemyIndex = 0) {
    super.play(game, enemyIndex);
    game.log('Override effect: Rend lands like a crushing finisher.');
  }
}

export class UtilityAttackCard extends AttackCard {
  constructor(art) {
    super('Feint', 1, 7, 'Deal 7 damage. Gain 4 Block.', art);
  }

  play(game, enemyIndex = 0) {
    super.play(game, enemyIndex);
    game.hero.gainBlock(4);
    game.log('Override effect: Feint also grants 4 Block.');
  }
}

export class FocusSkillCard extends SkillCard {
  constructor(art) {
    super('Meditate', 1, 5, 'Gain 5 Block. Gain 1 Energy.', art);
  }

  play(game) {
    super.play(game);
    game.hero.energy += 1;
    game.log('Override effect: Meditate restores 1 Energy.');
  }
}

export class Room {
  constructor(id, title) {
    this.id = id;
    this.title = title;
  }

  enter() {
    return `${this.title}`;
  }
}

export class BattleRoom extends Room {
  constructor(id, title, enemies) {
    super(id, title);
    this.enemies = enemies;
  }

  enter(game) {
    game.phase = 'battle';
    game.enemies = this.enemies;
    game.turnCount = 0;
    game.drawHand();
    return `${this.title} begins. ${this.enemies.map((enemy) => enemy.name).join(', ')} appear.`;
  }
}

export class BossRoom extends BattleRoom {
  constructor(id, title) {
    super(id, title, [new BossEnemy()]);
  }

  enter(game) {
    return `${super.enter(game)} The boss aura fills the screen.`;
  }
}

export class RewardRoom extends Room {
  constructor(id, title, rewards) {
    super(id, title);
    this.rewards = rewards;
  }

  enter(game) {
    game.phase = 'reward';
    game.pendingRewards = this.rewards;
    return `${this.title} opens. Pick 1 card to add to your deck.`;
  }
}

export class CampfireRoom extends Room {
  enter(game) {
    game.phase = 'campfire';
    return `${this.title} offers a quiet moment before the climb continues.`;
  }
}
