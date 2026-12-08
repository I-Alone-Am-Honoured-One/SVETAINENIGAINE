# Bites & Gains website

Static one-page site. No build step: open `index.html` or serve the folder.

- `index.html` page, `assets/css/style.css` styles
- `assets/js/hero.js` the scroll-driven pouch in the hero (three.js, `assets/js/pouch3d.js`)
- `assets/js/site.js` product gallery and launch-list form
- `tools/render.html` renders the 3D product images in `assets/img/`

Hosting: Cloudflare Pages, connected to this repo (no build command, output directory = repo root). Pushes to `main` deploy automatically.

Launch-list form: both forms post to `/api/subscribe`, a Cloudflare Pages Function in `functions/api/subscribe.js`. It saves each sign-up in a KV namespace that must be bound to the Pages project as `SIGNUPS` (Settings > Bindings). See the list in the Cloudflare dashboard under Storage & Databases > KV > the namespace: each key is `email:<address>`, with the language, page, country and time as its value.

Fonts: SIL Open Font License (`assets/fonts/OFL.txt`). three.js: MIT (`assets/js/three-LICENSE.txt`).
