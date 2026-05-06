import { CARD_ART, CARD_TEXT, DECKS, MAP_NODES, SCENES } from './data.js';

function shell(content, scene, extraClass = '') {
  return `
    <section class="screen ${extraClass}" style="--scene:url('${scene}')">
      <div class="vignette"></div>
      ${content}
    </section>
  `;
}

function hpBar(value, max) {
  const width = Math.max(0, Math.round((value / max) * 100));
  return `<div class="meter"><span style="width:${width}%"></span></div>`;
}

function monsterSprite(enemy) {
  const x = enemy.sprite.x * 128;
  const y = enemy.sprite.y * 128;
  return `<div class="sprite" style="background-image:url('./assets/characters/monsters.png'); background-position:-${x}px -${y}px"></div>`;
}

function splashView() {
  return shell(`
    <div class="splash-frame">
      <div class="title-stack">
        <p class="eyebrow">Roguelike Card Climber</p>
        <h1>Spirebound</h1>
        <p class="lead">Climb room by room, build your deck, survive elite fights, and break the summit guardian.</p>
        <div class="cta-row">
          <button class="gold-btn" data-action="goto-decks">Begin Ascent</button>
        </div>
      </div>
      <aside class="feature-panel">
        <h3>How it flows</h3>
        <ul>
          <li>Choose a starting deck.</li>
          <li>Enter the next room on the map.</li>
          <li>Drag attack cards onto an enemy to play them.</li>
          <li>Click skill cards to use them instantly.</li>
          <li>Pick rewards, rest at campfires, then beat the boss.</li>
        </ul>
      </aside>
    </div>
  `, SCENES.splash, 'scene-splash');
}

function deckView(state) {
  return shell(`
    <div class="window large">
      <header class="window-header">
        <div>
          <p class="eyebrow">Choose a starter</p>
          <h2>Choose Your Path</h2>
        </div>
        <button class="ghost-btn" data-action="goto-splash">Back</button>
      </header>
      <div class="deck-grid">
        ${DECKS.map((deck) => `
          <article class="deck-card ${state.deckChoice?.id === deck.id ? 'active' : ''}" data-deck="${deck.id}">
            <div class="deck-top">
              <span class="pill">${deck.title}</span>
              <span class="count">${deck.cards.length} cards</span>
            </div>
            <h3>${deck.name}</h3>
            <p>${deck.flavor}</p>
            <div class="starter-list">${deck.cards.map((card) => `<span>${card}</span>`).join('')}</div>
          </article>
        `).join('')}
      </div>
      <footer class="window-footer">
        <div class="muted-note">Selected deck: <strong>${state.deckChoice.name}</strong></div>
        <button class="gold-btn" data-action="start-run">Start Run</button>
      </footer>
    </div>
  `, SCENES.map, 'scene-map');
}

function sidePanel(state) {
  return `
    <aside class="hud-panel left">
      <div class="hero-portrait">
        <div class="portrait-core">SB</div>
        <div>
          <p class="eyebrow">The Climber</p>
          <h3>${state.hero.name}</h3>
          <p class="muted-note">${state.deckChoice.name}</p>
        </div>
      </div>
      <div class="stat-block"><span>HP</span><strong>${state.hero.health}/${state.hero.maxHealth}</strong>${hpBar(state.hero.health, state.hero.maxHealth)}</div>
      <div class="stat-inline"><span>Energy</span><strong>${state.hero.energy}</strong></div>
      <div class="stat-inline"><span>Block</span><strong>${state.hero.block}</strong></div>
      <div class="stat-inline"><span>Deck Size</span><strong>${state.hero.deck.length}</strong></div>
      <div class="stat-inline"><span>Relics</span><strong>${state.relics.length}</strong></div>
      <div class="mini-relics">${state.relics.map((relic) => `<span>${relic}</span>`).join('')}</div>
    </aside>
  `;
}

function logPanel(state) {
  return `
    <aside class="hud-panel right">
      <div class="panel-title-row">
        <h3>Combat Log</h3>
        <span class="pill">${state.phase}</span>
      </div>
      <div class="log-list">
        ${state.logs.map((log) => `<div class="log-item">${log}</div>`).join('')}
      </div>
    </aside>
  `;
}

function mapView(state) {
  return shell(`
    <div class="window game-shell">
      <header class="hud-top">
        <div>
          <p class="eyebrow">Act I</p>
          <h2>Spire Route</h2>
        </div>
        <button class="gold-btn" data-action="advance-node">Enter Next Room</button>
      </header>
      <div class="game-grid">
        ${sidePanel(state)}
        <main class="center-panel map-panel">
          <div class="map-banner">
            <div>
              <p class="eyebrow">Current destination</p>
              <h3>${state.currentNode?.title ?? 'Summit Reached'}</h3>
            </div>
            <p class="muted-note">Flow: battle → reward → campfire → battle → reward → boss. Press <strong>Enter Next Room</strong> to continue.</p>
          </div>
          <div class="spire-path">
            ${MAP_NODES.map((node, index) => {
              const status = index < state.mapIndex ? 'done' : index === state.mapIndex ? 'active' : 'locked';
              return `
                <div class="path-node ${status}">
                  <div class="node-icon ${node.type}">${node.type === 'battle' ? '⚔' : node.type === 'reward' ? '✦' : node.type === 'campfire' ? '🔥' : '👑'}</div>
                  <div>
                    <strong>${node.title}</strong>
                    <p>${node.type.toUpperCase()}</p>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </main>
        ${logPanel(state)}
      </div>
    </div>
  `, SCENES.map, 'scene-map');
}

function battleView(state) {
  const draggedCard = Number.isInteger(state.draggedCardIndex) ? state.hand[state.draggedCardIndex] : null;
  return shell(`
    <div class="window game-shell">
      <header class="hud-top">
        <div>
          <p class="eyebrow">Battle Encounter</p>
          <h2>${state.currentNode.title}</h2>
        </div>
        <div class="turn-controls"><span class="turn-badge">Your Turn · ${state.hero.energy} Energy</span><button class="ghost-btn" data-action="end-turn">End Turn</button></div>
      </header>
      <div class="game-grid">
        ${sidePanel(state)}
        <main class="center-panel battle-panel">
          <div class="battle-tip">
            <span class="pill">How to play</span>
            <p>${draggedCard && draggedCard.targeting === 'enemy' ? `Release <strong>${draggedCard.name}</strong> over a valid enemy to play it.` : 'Play as many cards as you can on your turn. Enemies only attack after you press End Turn.'}</p>
          </div>
          <section class="enemy-stage dropzone-wrap">
            ${state.enemies.map((enemy, index) => {
              const intent = enemy.chooseIntent();
              const isHover = state.dragHoverEnemy === index;
              return `
                <article class="enemy-card Target ${index === 0 ? 'targeted' : ''} ${isHover ? 'drop-hover is-dragOver' : ''}" data-enemy-index="${index}" data-dead="${enemy.alive ? 'false' : 'true'}">
                  <div class="intent-badge">${intent.icon} ${enemy.attackPower}</div>
                  ${monsterSprite(enemy)}
                  <h3>${enemy.name}</h3>
                  <p>${intent.text}</p>
                  <div class="stat-inline"><span>Block</span><strong>${enemy.block}</strong></div>
                  ${hpBar(enemy.health, enemy.maxHealth)}
                  <div class="drop-hint">Drop attack here</div>
                </article>
              `;
            }).join('')}
          </section>
          <section class="hand-row">
            ${state.hand.map((card, index) => `
              <article class="card-face Card ${!card.canPlay(state.hero) ? 'disabled' : ''} ${state.draggedCardIndex === index ? 'dragging' : ''}"
                data-card-index="${index}"
                data-targeting="${card.targeting}"
                data-play-card="${card.targeting === 'self' ? index : ''}">
                <div class="card-art" style="background-image:url('${card.art}')"></div>
                <div class="card-meta">
                  <div class="card-head">
                    <span class="cost-orb">${card.cost}</span>
                    <span class="pill">${card.type}</span>
                  </div>
                  <h3>${card.name}</h3>
                  <p>${card.description}</p>
                </div>
              </article>
            `).join('')}
          </section>
        </main>
        ${logPanel(state)}
      </div>
    </div>
  `, SCENES.battle, 'scene-battle');
}

function rewardView(state) {
  return shell(`
    <div class="window reward-window">
      <header class="window-header">
        <div>
          <p class="eyebrow">Card Reward</p>
          <h2>${state.currentNode.title}</h2>
        </div>
      </header>
      <div class="reward-grid">
        ${state.pendingRewards.map((reward) => `
          <article class="card-face reward" data-pick-reward="${reward}">
            <div class="card-art" style="background-image:url('${CARD_ART[reward] ?? CARD_ART.Strike}')"></div>
            <div class="card-meta">
              <div class="card-head"><span class="pill">Reward</span></div>
              <h3>${reward}</h3>
              <p>${CARD_TEXT[reward] ?? 'Add this card to your deck.'}</p>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `, SCENES.map, 'scene-map');
}

function campfireView(state) {
  return shell(`
    <div class="window campfire-window">
      <header class="window-header">
        <div>
          <p class="eyebrow">Campfire</p>
          <h2>${state.currentNode.title}</h2>
        </div>
      </header>
      <div class="campfire-layout">
        <div class="campfire-illustration">🔥</div>
        <div class="campfire-actions">
          <p class="lead">Choose one action before moving on.</p>
          <button class="gold-btn" data-campfire="rest">Rest (+18 HP)</button>
          <button class="ghost-btn" data-campfire="forge">Forge Resolve (+4 Max HP)</button>
        </div>
      </div>
    </div>
  `, SCENES.map, 'scene-map');
}

function endView(title, text, buttonText, action, scene) {
  return shell(`
    <div class="window end-window">
      <p class="eyebrow">Run Complete</p>
      <h1>${title}</h1>
      <p class="lead">${text}</p>
      <button class="gold-btn" data-action="${action}">${buttonText}</button>
    </div>
  `, scene, 'scene-splash');
}

export function renderApp(state) {
  switch (state.screen) {
    case 'splash': return splashView(state);
    case 'decks': return deckView(state);
    case 'map': return mapView(state);
    case 'battle': return battleView(state);
    case 'reward': return rewardView(state);
    case 'campfire': return campfireView(state);
    case 'win': return endView('The Spire Bends', 'You defeated the Bound Warden and completed the climb.', 'Play Again', 'reset-run', SCENES.splash);
    case 'lose': return endView('The Ascent Ends', 'You fell during the climb, but the tower still calls.', 'Retry', 'reset-run', SCENES.battle);
    default: return splashView(state);
  }
}
