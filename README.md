# Ayshu's Birthday Surprise

A static, responsive birthday experience for January 1. The welcome transition, CSS teddy illustrations, Three.js cake, photo lightbox, letter, replay flow, and music controls are implemented without a build step. Google Fonts, GSAP, Three.js, and Canvas Confetti load from CDNs, so an internet connection is needed for those enhancements.

## Personal Photos

Add the four original photographs to `assets/images/photos/` using these exact names:

- `7.jpg`
- `ayshu_(1).jpg`
- `ayshu.jpg`
- `8.jpg`

The gallery only displays files that exist. Until then, it shows labeled placeholders and the lightbox remains navigable without showing broken images. Replace the captions, paths, and alt text in `js/gallery.js`; update each alt text after inspecting the corresponding original photograph.

Captions are listed in `js/gallery.js`:

- `A moment worth remembering`
- `Little memories, endless happiness.`
- `Some moments become special forever.`
- `A beautiful memory with you.`

Images use `object-fit: contain` so their full original proportions remain visible.

## Background Piano

Place the permitted recording at `music/background.mp3`. Playback starts only when the visitor opens the surprise, fades in over 2.5 seconds, and continues as the visitor scrolls. The player stays fixed in the page and includes play/pause and volume controls. Playback gently fades around the 75-second point before looping to the start.

If the file is absent or cannot be played, the site continues normally and the player explains that `music/background.mp3` can be added later. No music recording is included in this project.

## Birthday Letter

Edit the text paragraphs inside `.letter-paper` in `index.html`. The envelope control and its open/closed state are handled in `js/main.js`.

## Color Palette

Change the CSS custom properties at the top of `css/birthday.css`:

- `--birthday-bg`
- `--birthday-pink`
- `--birthday-rose`
- `--birthday-deep`
- `--birthday-text`
- `--birthday-cream`

## Running Locally

Open `index.html` directly for the welcome experience. To use the gallery's file checks and test the complete site under HTTP, serve this folder with VS Code Live Server or another static-file server. Keep the site at the server root so the relative `assets/` and `music/` paths resolve.
