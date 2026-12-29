(() => {
  const photos = [
    {
      path: 'assets/images/photos/7.jpg',
      caption: 'A moment worth remembering',
      alt: 'Ayshu posing in a pink hijab in warm evening light.',
      available: true,
    },
    {
      path: 'assets/images/photos/8.jpg',
      caption: 'Little memories, endless happiness.',
      alt: 'Ayshu smiling beside a car outdoors.',
      available: true,
    },
    {
      path: 'assets/images/photos/ayshu.jpg',
      caption: 'Some moments become special forever.',
      alt: 'Ayshu wearing a brown dress and posing in a green garden.',
      available: true,
    },
    {
      path: 'assets/images/photos/aysha.jpg',
      caption: 'A beautiful memory with you.',
      alt: 'Ayshu in a pink hijab adjusting her scarf outdoors.',
      available: true,
    },
    {
      path: 'assets/images/photos/6.jpg',
      caption: 'A smile that lights up the day.',
      alt: 'Ayshu in an orange dress and grey hijab outdoors.',
      available: true,
    },
    {
      path: 'assets/images/photos/..jpg',
      caption: 'Another chapter filled with joy.',
      alt: 'Ayshu posing in a brown traditional dress under green trees.',
      available: true,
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

  function open(index) {
    activeIndex = index;
    updateLightbox();
    if (!dialog.open) {
      document.body.classList.add('dialog-lock');
      dialog.showModal();
    }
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
      lightboxImage.removeAttribute('width');
      lightboxImage.removeAttribute('height');
      lightboxImage.style.removeProperty('width');
      lightboxImage.style.removeProperty('height');
      lightboxImage.style.transform = 'none';
      lightboxImage.src = photo.path;
      lightboxImage.alt = photo.alt;
      lightboxImage.decoding = 'async';
      lightboxImage.hidden = false;
      placeholder.hidden = true;
    }
  }

  function close() {
    if (dialog.open) dialog.close();
    document.body.classList.remove('dialog-lock');
  }

  function move(direction) {
    activeIndex = (activeIndex + direction + photos.length) % photos.length;
    updateLightbox();
  }

  function init() {
    const cardImages = photos.map(createCard);
    photos.forEach((photo, index) => {
      if (!photo.available) return;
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
      if (event.key === 'ArrowLeft') move(1);
      if (event.key === 'ArrowRight') move(-1);
      if (event.key === 'Escape') close();
    });
  }

  function reset() {
    close();
    activeIndex = 0;
  }

  window.BirthdayGallery = { init, reset };
})();
