# Bites & Gains website

Static one-page site. No build step: open `index.html` or serve the folder.

- `index.html` page, `assets/css/style.css` styles
- `assets/js/hero.js` the scroll-driven pouch in the hero (three.js, `assets/js/pouch3d.js`)
- `assets/js/site.js` product gallery and launch-list form
- `tools/render.html` renders the 3D product images in `assets/img/`

Launch-list form: set `data-endpoint` on the form in `index.html` to a form service URL (for example Formspree) to start collecting emails.

Fonts: SIL Open Font License (`assets/fonts/OFL.txt`). three.js: MIT (`assets/js/three-LICENSE.txt`).
