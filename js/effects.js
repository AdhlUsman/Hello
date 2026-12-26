(() => {
  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celebrationColors = ['#FFE1E8', '#F7A8B8', '#D96C86', '#FFF9F0', '#C9A769'];
  let revealObserver = null;

  function initReveal() {
    initAmbientEffects();
    revealObserver?.disconnect();
    revealObserver = null;
    const elements = document.querySelectorAll('.reveal');
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    revealObserver = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0.08 });

    elements.forEach((element) => revealObserver.observe(element));
  }

  function celebrate(origin = { x: 0.5, y: 0.62 }) {
    if (prefersReducedMotion()) return;
    if (typeof window.confetti === 'function') {
      window.confetti({
        particleCount: 68,
        spread: 72,
        startVelocity: 28,
        gravity: 0.85,
        scalar: 0.82,
        origin,
        colors: celebrationColors,
        disableForReducedMotion: true,
      });
    }
  }

  function initAmbientEffects() {
    if (prefersReducedMotion() || document.querySelector('.ambient-effects')) return;
    const layer = document.createElement('div');
    layer.className = 'ambient-effects';
    layer.setAttribute('aria-hidden', 'true');
    const symbols = ['♡', '✦', '❀', '·'];
    for (let i = 0; i < 10; i += 1) {
      const particle = document.createElement('i');
      particle.textContent = symbols[i % symbols.length];
      particle.style.setProperty('--x', `${(i * 37 + 11) % 96}%`);
      particle.style.setProperty('--delay', `${(i % 6) * 1.1}s`);
      particle.style.setProperty('--duration', `${8 + (i % 4) * 2}s`);
      layer.append(particle);
    }
    document.body.append(layer);
  }

  window.BirthdayEffects = { initReveal, celebrate, initAmbientEffects };
})();
