(() => {
  const opening = document.querySelector('#opening');
  const openingButton = document.querySelector('#open-surprise');
  const openingStatus = document.querySelector('#opening-status');
  const birthdaySite = document.querySelector('#birthday-site');
  const letterInteraction = document.querySelector('#letter-interaction');
  const letterButton = document.querySelector('#open-letter');
  const letterStatus = document.querySelector('#letter-status');
  const replayButton = document.querySelector('#replay-surprise');
  const backToTop = document.querySelector('#back-to-top');
  const wishSurprise = document.querySelector('#wish-surprise');
  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cakeReady = false;
  let openingInProgress = false;

  const backgroundMusic = document.querySelector('#background-music');
  const musicKnob = document.querySelector('#music-knob');
  const musicPanel = document.querySelector('#music-volume-panel');
  const musicVolume = document.querySelector('#music-volume');
  const musicVolumeValue = document.querySelector('#music-volume-value');

  if (backgroundMusic) backgroundMusic.volume = 0.25;

  function showBirthdaySite() {
    document.body.classList.remove('opening-lock');
    birthdaySite.hidden = false;
    birthdaySite.inert = false;
    birthdaySite.removeAttribute('aria-hidden');
    requestAnimationFrame(() => {
      birthdaySite.classList.add('is-visible');
      window.BirthdayEffects.initReveal();
      window.BirthdayCharacters.init();
      if (!cakeReady) {
        window.BirthdayCake.init();
        cakeReady = true;
      }
    });
  }

  function openSurprise() {
    if (openingInProgress) return;

    if (backgroundMusic) {
      backgroundMusic.volume = 0.25;
      backgroundMusic.play().catch((error) => {
        console.warn('Background music could not start:', error);
      });
    }

    openingInProgress = true;
    openingButton.disabled = true;
    opening.classList.add('is-opening');
    openingStatus.textContent = 'Opening your birthday surprise...';
    document.body.classList.add('opening-lock');

    window.setTimeout(() => {
      showBirthdaySite();
      opening.hidden = true;
      openingInProgress = false;
    }, 3000);
  }

  function toggleLetter() {
    const isOpen = !letterInteraction.classList.contains('is-open');
    letterInteraction.classList.toggle('is-open', isOpen);
    letterButton.setAttribute('aria-expanded', String(isOpen));
    letterButton.firstChild.textContent = isOpen ? 'Close Letter ' : 'Open Letter ';
    letterStatus.textContent = isOpen ? 'A little letter, opened just for you.' : 'A little note, folded with care.';

    if (isOpen && window.matchMedia('(max-width: 600px)').matches) {
      requestAnimationFrame(() => {
        letterInteraction.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      });
    }
  }

  async function replaySurprise() {
    window.BirthdayGallery.reset();
    window.BirthdayCake.reset();
    window.BirthdayCake.setActive(false);
    window.BirthdayCharacters.reset();
    letterInteraction.classList.remove('is-open');
    letterButton.setAttribute('aria-expanded', 'false');
    letterButton.firstChild.textContent = 'Open Letter ';
    letterStatus.textContent = 'A little note, folded with care.';
    birthdaySite.classList.remove('is-visible');
    birthdaySite.inert = true;
    birthdaySite.setAttribute('aria-hidden', 'true');
    birthdaySite.hidden = true;
    opening.hidden = false;
    document.body.classList.add('opening-lock');
    opening.classList.remove('is-opening', 'is-dismissed');
    openingButton.disabled = false;
    openingStatus.textContent = 'A little birthday world is waiting inside.';
    openingInProgress = false;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  musicKnob.addEventListener('click', () => {
    const isOpen = !musicPanel.hidden;
    musicPanel.hidden = isOpen;
    musicKnob.setAttribute('aria-expanded', String(!isOpen));
  });

  musicVolume.addEventListener('input', () => {
    const volume = Number(musicVolume.value) / 100;
    if (backgroundMusic) backgroundMusic.volume = volume;
    musicVolumeValue.textContent = `${musicVolume.value}%`;
  });

  document.addEventListener('pointerdown', (event) => {
    if (!document.querySelector('#music-control').contains(event.target)) {
      musicPanel.hidden = true;
      musicKnob.setAttribute('aria-expanded', 'false');
    }
  });

  openingButton.addEventListener('click', openSurprise);
  letterButton.addEventListener('click', toggleLetter);
  replayButton.addEventListener('click', replaySurprise);
  wishSurprise.addEventListener('click', () => window.BirthdayEffects?.celebrate({ x: 0.5, y: 0.58 }));
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }));
  window.addEventListener('scroll', () => backToTop.classList.toggle('is-visible', window.scrollY > 700), { passive: true });
  window.BirthdayGallery.init();
  document.body.classList.add('opening-lock');
})();
