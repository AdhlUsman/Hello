(() => {
  const photos = [
    {
      path: 'assets/images/photos/7.jpg',
      caption: 'A moment worth remembering',
      alt: 'Personal birthday photograph 7.jpg. Replace this alt text with a description of the photo.',
    },
    {
      path: 'assets/images/photos/ayshu_(1).jpg',
      caption: 'Little memories, endless happiness.',
      alt: 'Personal birthday photograph ayshu_(1).jpg. Replace this alt text with a description of the photo.',
    },
    {
      path: 'assets/images/photos/ayshu.jpg',
      caption: 'Some moments become special forever.',
      alt: 'Personal birthday photograph ayshu.jpg. Replace this alt text with a description of the photo.',
    },
    {
      path: 'assets/images/photos/8.jpg',
      caption: 'A beautiful memory with you.',
      alt: 'Personal birthday photograph 8.jpg. Replace this alt text with a description of the photo.',
    },
  ];

  const gallery = document.querySelector('#gallery-grid');
  const dialog = document.querySelector('#photo-lightbox');
  const lightboxImage = document.querySelector('#lightbox-image');
  const placeholder = document.querySelector('#lightbox-placeholder');
  const caption = document.querySelector('#lightbox-caption');
  let activeIndex = 0;
  let imageAvailable = photos.map(() => false);

  function createCard(photo, index) {
    const card = document.createElement('button');
    card.className = 'memory-card';
    card.type = 'button';
    card.setAttribute('aria-label', `Open photo: ${photo.caption}`);
    card.dataset.photoIndex = String(index);

    const media = document.createElement('span');
    media.className = 'memory-card__media';
    media.setAttribute('aria-hidden', 'true');

    const empty = document.createElement('span');
    empty.className = 'memory-card__placeholder';
    const heart = document.createElement('span');
    heart.className = 'memory-card__placeholder-heart';
    heart.textContent = '♡';
    const filename = document.createElement('span');
    filename.className = 'memory-card__filename';
    filename.textContent = photo.path.split('/').pop();
    const instruction = document.createElement('small');
    instruction.textContent = 'Add the original photo to bring this memory to life.';
    empty.append(heart, filename, instruction);

    const image = document.createElement('img');
    image.className = 'memory-card__image';
    image.alt = photo.alt;
    image.loading = 'lazy';
    image.hidden = true;
    media.append(empty, image);

    const cornerHeart = document.createElement('span');
    cornerHeart.className = 'memory-card__corner-heart';
    cornerHeart.setAttribute('aria-hidden', 'true');
    cornerHeart.textContent = '♡';

    const cardCaption = document.createElement('span');
    cardCaption.className = 'memory-card__caption';
    cardCaption.textContent = photo.caption;

    card.append(media, cornerHeart, cardCaption);
    card.addEventListener('click', () => open(index));
    gallery.append(card);

    return { image, empty };
  }

  async function assetExists(path) {
    if (window.location.protocol === 'file:') {
      return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(true);
        image.onerror = () => resolve(false);
        image.src = path;
      });
    }
    try {
      const response = await fetch(path, { method: 'HEAD', cache: 'no-store' });
      return response.ok;
    } catch {
      return false;
    }
  }

  function open(index) {
    activeIndex = index;
    updateLightbox();
    if (!dialog.open) dialog.showModal();
    document.querySelector('#lightbox-close').focus();
  }

  function updateLightbox() {
    const photo = photos[activeIndex];
    caption.textContent = photo.caption;
    placeholder.querySelector('p').textContent = photo.caption;
    placeholder.querySelector('small').textContent = `Add ${photo.path.split('/').pop()} to ${photo.path.replace(/[^/]+$/, '')} to view the original photograph.`;
    lightboxImage.hidden = true;
    placeholder.hidden = false;

    if (imageAvailable[activeIndex]) {
      lightboxImage.src = photo.path;
      lightboxImage.alt = photo.alt;
      lightboxImage.hidden = false;
      placeholder.hidden = true;
    }
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  function move(direction) {
    activeIndex = (activeIndex + direction + photos.length) % photos.length;
    updateLightbox();
  }

  function init() {
    const cardImages = photos.map(createCard);
    photos.forEach(async (photo, index) => {
      if (!(await assetExists(photo.path))) return;
      const image = new Image();
      image.onload = () => {
        imageAvailable[index] = true;
        cardImages[index].image.src = photo.path;
        cardImages[index].image.hidden = false;
        cardImages[index].empty.hidden = true;
        if (dialog.open && activeIndex === index) updateLightbox();
      };
      image.src = photo.path;
    });

    document.querySelector('#lightbox-close').addEventListener('click', close);
    document.querySelector('#lightbox-previous').addEventListener('click', () => move(-1));
    document.querySelector('#lightbox-next').addEventListener('click', () => move(1));
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) close();
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      close();
    });
    document.addEventListener('keydown', (event) => {
      if (!dialog.open) return;
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'Escape') close();
    });
  }

  function reset() {
    close();
    activeIndex = 0;
  }

  window.BirthdayGallery = { init, reset };
})();
