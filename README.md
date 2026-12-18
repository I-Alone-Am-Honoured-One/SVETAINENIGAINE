# Bites & Gains website

A one-page waitlist site. Its one job is getting people to join the waitlist (people mostly arrive from a QR code, so it is built phone first). No build step: everything is in `index.html` (styles and script inline).

- Lithuanian is the default; the LT/EN switch remembers the choice, and `?lang=en` opens it in English.
- Images: `assets/img/hero-720.webp` (photo), `pouch-640.webp` (pouch), `logo-cream.webp`, `icon-64.png`, `p-pouch.webp` (link preview image).
- `_redirects` sends the old science and blog pages to the home page.

Hosting: Cloudflare Pages, connected to this repo (no build command, output directory = repo root). Pushes to `main` deploy automatically; other branches get a preview URL.

Sign-up form: posts to `/api/subscribe`, a Cloudflare Pages Function in `functions/api/subscribe.js`. It saves each sign-up in a KV namespace that must be bound to the Pages project as `SIGNUPS` (Settings > Bindings, for both Production and Preview). Each key is `email:<address>`, with the language, page, country and time as its value.

Fonts: SIL Open Font License (`assets/fonts/OFL.txt`).
