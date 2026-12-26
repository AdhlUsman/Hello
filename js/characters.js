(() => {
  const stage = document.querySelector('#princess-stage');
  const cards = [...document.querySelectorAll('.princess-card')];
  const status = document.querySelector('#princess-status');
  const initialWishes = new Map(cards.map((card) => [card, card.querySelector('.princess-card__wish').textContent]));
  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function createEffect(card, button) {
    stage.querySelectorAll('.princess-effect').forEach((effect) => effect.remove());
    const stageBounds = stage.getBoundingClientRect();
    const buttonBounds = button.getBoundingClientRect();
    const effect = document.createElement('span');
    effect.className = `princess-effect princess-effect--${card.dataset.effect}`;
    effect.setAttribute('aria-hidden', 'true');
    effect.textContent = card.dataset.effect === 'flowers' ? '✿  ✧  ✿' : '✦  ✧  ✦';
    effect.style.left = `${buttonBounds.left - stageBounds.left + buttonBounds.width / 2}px`;
    effect.style.top = `${buttonBounds.top - stageBounds.top + buttonBounds.height * 0.43}px`;
    effect.addEventListener('animationend', () => effect.remove(), { once: true });
    effect.addEventListener('animationcancel', () => effect.remove(), { once: true });
    stage.append(effect);
  }

  cards.forEach((card) => {
    const button = card.querySelector('.princess-card__button');
    const wish = card.querySelector('.princess-card__wish');
    const gesture = button.querySelector('.princess-card__gesture');

    gesture.addEventListener('animationend', (event) => {
      if (event.animationName === 'princess-celebrate') button.classList.remove('is-celebrating');
    });

    button.addEventListener('click', () => {
      const message = button.dataset.specialMessage;
      wish.textContent = message;
      status.textContent = message;
      cards.forEach((otherCard) => otherCard.querySelector('.princess-card__button').classList.remove('is-celebrating'));
      if (prefersReducedMotion()) return;
      createEffect(card, button);
      button.classList.remove('is-celebrating');
      void button.offsetWidth;
      button.classList.add('is-celebrating');
    });
  });

  function init() {
    if (stage) stage.classList.add('is-visible');
  }

  function reset() {
    if (!stage) return;
    stage.classList.remove('is-visible');
    stage.querySelectorAll('.princess-effect').forEach((effect) => effect.remove());
    cards.forEach((card) => {
      card.querySelector('.princess-card__wish').textContent = initialWishes.get(card);
      card.querySelector('.princess-card__button').classList.remove('is-celebrating');
    });
    status.textContent = 'Two birthday wishes are waiting for you.';
  }

  window.BirthdayCharacters = { init, reset };
})();
