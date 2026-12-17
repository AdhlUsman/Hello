(() => {
  const audio = document.querySelector('#background-music');
  const player = document.querySelector('#music-player');
  const toggle = document.querySelector('#music-toggle');
  const volume = document.querySelector('#music-volume');
  const status = document.querySelector('#music-status');
  let targetVolume = Number(volume.value);
  let availability = 'unknown';
  let fadeToken = 0;
  let loopInProgress = false;

  function setStatus(message) {
    status.textContent = message;
  }

  function showUnavailable() {
    availability = 'missing';
    player.classList.add('is-unavailable');
    audio.pause();
    audio.volume = 0;
    player.classList.remove('is-playing');
    toggle.setAttribute('aria-label', 'Piano music is unavailable');
    toggle.title = 'Add music/background.mp3 to enable piano music';
    setStatus('Add music/background.mp3 to enable');
  }

  function fadeTo(nextVolume, duration, onComplete) {
    const token = ++fadeToken;
    const startVolume = audio.volume;
    const startTime = performance.now();

    function frame(now) {
      if (token !== fadeToken) return;
      const progress = Math.min(1, (now - startTime) / duration);
      audio.volume = startVolume + (nextVolume - startVolume) * progress;
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else if (onComplete) {
        onComplete();
      }
    }

    requestAnimationFrame(frame);
  }

  async function probeSource() {
    const source = audio.dataset.src;
    if (window.location.protocol === 'file:') {
      audio.src = source;
      availability = 'available';
      setStatus('Starts when you open the surprise');
      return;
    }
    try {
      const response = await fetch(source, { method: 'HEAD', cache: 'no-store' });
      availability = response.ok ? 'available' : 'missing';
      if (availability === 'missing') showUnavailable();
      else {
        audio.src = source;
        setStatus('Starts when you open the surprise');
      }
    } catch {
      availability = 'unknown';
      setStatus('Starts when you open the surprise');
    }
  }

  async function play() {
    if (availability === 'missing') {
      setStatus('Add music/background.mp3 to enable');
      return false;
    }
    audio.volume = 0;
    try {
      await audio.play();
      player.classList.add('is-playing');
      toggle.setAttribute('aria-label', 'Pause background piano music');
      toggle.title = 'Pause background piano music';
      setStatus('A soft piano, just for this moment');
      fadeTo(targetVolume, 2500);
      return true;
    } catch {
      showUnavailable();
      return false;
    }
  }

  function pause() {
    if (audio.paused) return;
    fadeTo(0, 900, () => {
      audio.pause();
      player.classList.remove('is-playing');
      toggle.setAttribute('aria-label', 'Play background piano music');
      toggle.title = 'Play background piano music';
      setStatus('Paused');
    });
  }

  function togglePlayback() {
    if (audio.paused) play();
    else pause();
  }

  function stopGracefully() {
    if (audio.paused) return Promise.resolve();
    return new Promise((resolve) => {
      fadeTo(0, 700, () => {
        audio.pause();
        audio.currentTime = 0;
        player.classList.remove('is-playing');
        toggle.setAttribute('aria-label', 'Play background piano music');
        toggle.title = 'Play background piano music';
        resolve();
      });
    });
  }

  function handleLoopWindow() {
    if (audio.currentTime < 75 || loopInProgress || audio.paused) return;
    loopInProgress = true;
    fadeTo(0, 1600, () => {
      audio.currentTime = 0;
      audio.play().then(() => fadeTo(targetVolume, 1800, () => { loopInProgress = false; })).catch(showUnavailable);
    });
  }

  function init() {
    audio.volume = targetVolume;
    toggle.addEventListener('click', togglePlayback);
    volume.addEventListener('input', () => {
      targetVolume = Number(volume.value);
      if (!audio.paused) audio.volume = targetVolume;
    });
    audio.addEventListener('timeupdate', handleLoopWindow);
    audio.addEventListener('error', showUnavailable);
    probeSource();
  }

  function setVisible(isVisible) {
    player.hidden = !isVisible;
  }

  window.BirthdayMusic = { init, play, stopGracefully, setVisible };
})();
