# Sleman Dayoub — Portfolio

Personal portfolio of Sleman Dayoub, a software engineer and mobile app developer.

**Live site:** https://slemandayoub7.github.io/

Built as a static site with plain HTML, CSS and JavaScript. Everything the page needs is stored locally in `assets/`: app artwork, screenshots, the CV, and self-hosted fonts and icons. No third-party CDN is required.

## Structure

- `index.html` — page content
- `styles.css` — font and icon definitions, layout, theme and responsive styles
- `script.js` — navigation, reveals, interactive galleries and the mouse-reactive background
- `assets/covers` and `assets/shots` — app covers, screenshots and icons
- `assets/fonts` — Manrope, Instrument Serif and a subset Phosphor icon font
- `assets/logos` — technology and tool logos used in the skills strip
- `assets/docs` — downloadable CV
- `assets/og` — social preview image

## Local preview

Open `index.html` directly, or serve the folder:

```bash
python -m http.server 8765 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:8765/`.
