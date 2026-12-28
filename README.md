# Hello, I'm Snigdha

My personal website: a pixel-art evening walk through Lucknow, Goa and Bangalore, with a map, an optional guide and a plain profile page for anyone in a hurry (`/#profile`).

No build step and no dependencies. GitHub Pages serves these files as they are.

## Change the words

- **Card and character text, trivia, relics and links:** `js/content.js`
- **Plain profile page:** `index.html`, from `id="profile"` down

## Turn on the "leave your details" form

GitHub Pages cannot receive form submissions, so the form needs a form service such as [Formspree](https://formspree.io).

1. Create a form there and copy its endpoint, which looks like `https://formspree.io/f/abcdwxyz`.
2. Paste it into `contactEndpoint` in `js/content.js`.

The form then appears at the end of the walk and on the profile page. While `contactEndpoint` is empty, both point to LinkedIn instead.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Add `?debug` to expose `window.__game` in the console.

## Where things are

| File | What it does |
| --- | --- |
| `js/content.js` | All in-game writing and settings |
| `js/world.js` | City maps: ground, scenery, characters, relic positions and the guide's directions |
| `js/cast.js` | Heroes, city folk and relic drawings |
| `js/props.js` | Buildings, trees and street furniture |
| `js/pix.js` | Pixel drawing helpers |
| `js/game.js` | Movement, rendering, dialogs and saving |
| `js/audio.js` | Generated music and sounds |

All artwork and music is made by code in this repository. The fonts, Tiro Devanagari Hindi and Hind, are under the SIL Open Font License (see `assets/fonts`).

The logos in `assets/logos` are trademarks of their owners, and only show where I have worked and studied.
