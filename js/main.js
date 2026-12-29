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

  function initBirthStoryLanguage() {
    const switcher = document.querySelector('#birth-language-switcher');
    const storyText = document.querySelector('#birth-story-text');
    const textWrap = document.querySelector('.birth-story__text-wrap');
    if (!switcher || !storyText || !textWrap) return;

    const stories = {
      manglish: '2013 January 1, Tuesday, ravile krithyam 7:00 manikku Kozhikode Aster MIMS Hospital-il, Musthafa-yudeyum Rasheeda-yudeyum jeevithathile ettavum manoharamaya nimishamaayi oru kunju mol janichu. Avalkku Ayisha Naznin ennu perittu, ellavarum snehathode Ayshu ennu vilichu. Avalude varavode avarude lokam santhoshavum snehavum kondu niranjnu. Aa divasam oru kunju molude jananam maathramalla, oru sundaramaaya kadhayude thudakkam koodiyaayirunnu. ❤️',
      english: 'On Tuesday, 1st January 2013, at exactly 7:00 AM, a beautiful little girl was born at Aster MIMS Hospital, Kozhikode, to her loving parents, Musthafa and Rasheeda. They named her Ayisha Naznin, lovingly known as Ayshu. Her arrival filled their world with endless happiness, love, and countless dreams. That morning marked not just the birth of a little girl, but the beginning of a beautiful story called Ayisha Naznin. ❤️'
    };

    const options = [...switcher.querySelectorAll('.language-switcher__option')];
    let activeLanguage = 'manglish';
    let transitionTimer = 0;

    try {
      const savedLanguage = sessionStorage.getItem('ayshu-birth-story-language');
      if (savedLanguage === 'english' || savedLanguage === 'manglish') activeLanguage = savedLanguage;
    } catch (error) {}

    function setLanguage(language, animate = true) {
      if (language !== 'manglish' && language !== 'english') return;

      switcher.dataset.selected = language;
      options.forEach((option) => {
        const isActive = option.dataset.language === language;
        option.classList.toggle('is-active', isActive);
        option.setAttribute('aria-checked', String(isActive));
        option.tabIndex = isActive ? 0 : -1;
      });

      if (language === activeLanguage && storyText.textContent === stories[language]) return;
      activeLanguage = language;
      try { sessionStorage.setItem('ayshu-birth-story-language', language); } catch (error) {}

      window.clearTimeout(transitionTimer);
      if (!animate || prefersReducedMotion()) {
        storyText.classList.remove('is-changing');
        storyText.textContent = stories[language];
        return;
      }

      storyText.classList.add('is-changing');
      transitionTimer = window.setTimeout(() => {
        storyText.textContent = stories[language];
        requestAnimationFrame(() => storyText.classList.remove('is-changing'));
      }, 230);
    }

    options.forEach((option) => {
      option.addEventListener('click', () => setLanguage(option.dataset.language));
      option.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const language = event.key === 'ArrowLeft' ? 'manglish' : 'english';
        setLanguage(language);
        switcher.querySelector(`[data-language="${language}"]`).focus();
      });
    });

    [switcher, textWrap].forEach((gestureArea) => {
      let startX = null;
      let startY = null;

      gestureArea.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        startX = event.clientX;
        startY = event.clientY;
      });

      gestureArea.addEventListener('pointerup', (event) => {
        if (startX === null || startY === null) return;
        const deltaX = event.clientX - startX;
        const deltaY = event.clientY - startY;
        startX = null;
        startY = null;
        if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
        setLanguage(deltaX < 0 ? 'english' : 'manglish');
      });

      gestureArea.addEventListener('pointercancel', () => {
        startX = null;
        startY = null;
      });
    });

    setLanguage(activeLanguage, false);
  }

  initBirthStoryLanguage();

})();
