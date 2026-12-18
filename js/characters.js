(() => {
  const bears = document.querySelectorAll('.teddy--hero, .teddy--final');
  const hugPair = document.querySelector('.hugging-pair');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init() {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      bears.forEach((bear) => bear.classList.add('is-visible'));
      if (hugPair) hugPair.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.45 });

    bears.forEach((bear) => observer.observe(bear));
    if (hugPair) observer.observe(hugPair);
  }

  function reset() {
    bears.forEach((bear) => bear.classList.remove('is-visible'));
    if (hugPair) hugPair.classList.remove('is-visible');
  }

  window.BirthdayCharacters = { init, reset };
})();
