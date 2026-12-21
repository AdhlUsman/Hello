# Ayshu's Birthday Surprise

A static, responsive birthday experience for January 1. The welcome transition, CSS teddy illustrations, Three.js cake, photo lightbox, letter, replay flow, and celebration effects are implemented without a build step. Google Fonts, GSAP, Three.js, and Canvas Confetti load from CDNs, so an internet connection is needed for those enhancements.

## Personal Photos

Add the four original photographs to `assets/images/photos/` using these exact names:

- `7.jpg`
- `ayshu_(1).jpg`
- `ayshu.jpg`
- `8.jpg`

The gallery keeps four intentional placeholders until a real photograph is explicitly enabled. After adding an original photo, set that entry's `available` value to `true` in `js/gallery.js`. The other entries should remain `false`, preventing broken-image and 404 requests. Replace captions, paths, and alt text as needed; update each alt text after inspecting the corresponding photograph.

Captions are listed in `js/gallery.js`:

- `A moment worth remembering`
- `Little memories, endless happiness.`
- `Some moments become special forever.`
- `A beautiful memory with you.`

Images use `object-fit: contain` so their full original proportions remain visible.

## Music

The background music player has been removed. No audio file or music controls are required.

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
