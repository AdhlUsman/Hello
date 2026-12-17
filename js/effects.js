(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celebrationColors = ['#FFE1E8', '#F7A8B8', '#D96C86', '#FFF9F0', '#C9A769'];

  function initReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0.08 });

    elements.forEach((element) => observer.observe(element));
  }

  function celebrate(origin = { x: 0.5, y: 0.62 }) {
    if (reducedMotion) return;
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

  window.BirthdayEffects = { initReveal, celebrate };
})();
