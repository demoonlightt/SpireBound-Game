import { GameState } from './game.js';
import { renderApp } from './render.js';
import { enableDragDrop } from './dragdrop.js';

const app = document.getElementById('app');
const state = new GameState();

function repaint() {
  app.innerHTML = renderApp(state);
  if (state.screen === 'battle') {
    enableDragDrop(app, state, (cardIndex, enemyIndex) => {
      state.playCard(cardIndex, enemyIndex);
      repaint();
    });
  }
}

app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action], [data-deck], [data-play-card], [data-pick-reward], [data-campfire]');
  if (!target) return;

  if (target.dataset.action === 'goto-decks') {
    state.screen = 'decks';
  } else if (target.dataset.action === 'goto-splash') {
    state.screen = 'splash';
  } else if (target.dataset.action === 'start-run') {
    state.startRun();
  } else if (target.dataset.action === 'advance-node') {
    state.nextNode();
  } else if (target.dataset.action === 'end-turn') {
    state.endTurn();
  } else if (target.dataset.action === 'reset-run') {
    state.startRun();
  } else if (target.dataset.deck) {
    state.setDeck(target.dataset.deck);
  } else if (target.dataset.playCard !== undefined && target.dataset.playCard !== '') {
    state.playCard(Number(target.dataset.playCard), 0);
  } else if (target.dataset.pickReward) {
    state.pickReward(target.dataset.pickReward);
  } else if (target.dataset.campfire) {
    state.campfire(target.dataset.campfire);
  }

  repaint();
});

repaint();
