function canDropOnTarget(cardEl, targetEl) {
  if (!targetEl) return false;
  if (!cardEl) return false;
  if (cardEl.classList.contains('disabled')) return false;
  const targeting = cardEl.dataset.targeting;
  const isDead = targetEl.classList.contains('Target--isDead') || targetEl.dataset.dead === 'true';
  return targeting === 'enemy' && !isDead;
}

function animateCardToHand(cardEl) {
  cardEl.classList.add('returning');
  cardEl.style.transition = 'transform 180ms ease, left 180ms ease, top 180ms ease';
  cardEl.style.transform = 'translate(0px, 0px) scale(1)';
  cardEl.style.left = '0px';
  cardEl.style.top = '0px';
  window.setTimeout(() => {
    cardEl.classList.remove('returning', 'floating', 'dragging-ghost');
    cardEl.style.transition = '';
    cardEl.style.transform = '';
    cardEl.style.left = '';
    cardEl.style.top = '';
    cardEl.style.position = '';
    cardEl.style.zIndex = '';
    cardEl.style.pointerEvents = '';
  }, 190);
}

export function enableDragDrop(container, state, afterRelease) {
  let active = null;

  const clearTargets = () => {
    container.querySelectorAll('[data-enemy-index]').forEach((el) => el.classList.remove('is-dragOver'));
    state.dragHoverEnemy = null;
  };

  const endDrag = (released = false) => {
    if (!active) return;
    const { cardEl } = active;

    let validTarget = null;
    for (const targetEl of container.querySelectorAll('[data-enemy-index]')) {
      const rect = targetEl.getBoundingClientRect();
      const within = active.x >= rect.left && active.x <= rect.right && active.y >= rect.top && active.y <= rect.bottom;
      if (within && canDropOnTarget(cardEl, targetEl)) {
        validTarget = targetEl;
        break;
      }
    }

    if (released && validTarget) {
      afterRelease(Number(cardEl.dataset.cardIndex), Number(validTarget.dataset.enemyIndex), cardEl);
      cardEl.classList.remove('floating', 'dragging-ghost');
      cardEl.style.position = '';
      cardEl.style.zIndex = '';
      cardEl.style.left = '';
      cardEl.style.top = '';
      cardEl.style.transform = '';
      cardEl.style.pointerEvents = '';
    } else {
      animateCardToHand(cardEl);
    }

    clearTargets();
    state.draggedCardIndex = null;
    active = null;
  };

  container.querySelectorAll('[data-card-index]').forEach((cardEl) => {
    if (cardEl.dataset.targeting !== 'enemy' || cardEl.classList.contains('disabled')) return;

    const onPointerDown = (event) => {
      if (event.button !== 0) return;
      if (event.target.closest('button')) return;
      event.preventDefault();

      const rect = cardEl.getBoundingClientRect();
      active = {
        cardEl,
        startLeft: rect.left,
        startTop: rect.top,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        x: event.clientX,
        y: event.clientY,
      };
      state.draggedCardIndex = Number(cardEl.dataset.cardIndex);

      cardEl.setPointerCapture?.(event.pointerId);
      cardEl.style.position = 'fixed';
      cardEl.style.left = `${rect.left}px`;
      cardEl.style.top = `${rect.top}px`;
      cardEl.style.width = `${rect.width}px`;
      cardEl.style.zIndex = '60';
      cardEl.style.pointerEvents = 'none';
      cardEl.classList.add('floating', 'dragging-ghost');
    };

    const onPointerMove = (event) => {
      if (!active || active.cardEl !== cardEl) return;
      active.x = event.clientX;
      active.y = event.clientY;

      const x = event.clientX - active.offsetX;
      const y = event.clientY - active.offsetY;
      cardEl.style.left = `${x}px`;
      cardEl.style.top = `${y}px`;
      cardEl.style.transform = 'rotate(-4deg) scale(1.03)';

      let hovered = null;
      for (const targetEl of container.querySelectorAll('[data-enemy-index]')) {
        const rect = targetEl.getBoundingClientRect();
        const within = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
        const valid = within && canDropOnTarget(cardEl, targetEl);
        targetEl.classList.toggle('is-dragOver', valid);
        if (valid) hovered = Number(targetEl.dataset.enemyIndex);
      }
      state.dragHoverEnemy = hovered;
    };

    const onPointerUp = () => endDrag(true);
    const onPointerCancel = () => endDrag(false);

    cardEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
  });
}
