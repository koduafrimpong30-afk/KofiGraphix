# KofiGraphix — Portfolio Website

The source of truth for the **KofiGraphix** personal portfolio website — including the website code, portfolio imagery, motion graphics and project documentation.

- **Brand:** KofiGraphix
- **Name:** Kofi Frimpong Kodua
- **Professional title:** Healthcare Creative Designer | PharmD Graduate
- **Core work:** graphic design, motion graphics, video editing and healthcare visual communication.

The site is a single, responsive, image-led homepage built with [Vite](https://vite.dev/) (vanilla HTML, CSS and ES modules — no UI framework), deployed to GitHub Pages.

---

## Quick start

```bash
npm install
npm run dev        # local dev server on http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build on http://localhost:4173
```

Optional asset regeneration (requires Python 3 + Pillow, ImageMagick, and ffmpeg — see [Asset pipeline](#asset-pipeline)):

```bash
npm run assets:stills   # assets/stills/  → public/images/**
npm run assets:motion   # assets/motion/  → public/videos/**  (MP4 + poster)
```

---

## Homepage structure

One page only, exactly as approved in the brief (`docs/KofiGraphix_ArenaAI_Website_Brief_and_Portfolio.pdf`):

1. **Header** — wordmark + four navigation items: `Home | Work | About | Contact` (anchor links on the same page; compact mobile menu below 900px)
2. **Hero** — name, title, headline, supporting text, `Explore My Work` and `Let's Work Together`, and a collage of real portfolio work
3. **Featured Work** — *Selected Works*, introduction, five project groups and the `View All Projects` button
4. **About Preview** — *The Creative Mind Behind the Designs.*, the approved quote and the `More About Me` button
5. **Final CTA** — *Have a Project in Mind?* and the `Let's Work Together` button
6. **Footer** — name, role, navigation, WhatsApp, email, availability and copyright

There are no extra pages, project detail pages, blog, services page, CMS, login, shop, booking system or contact form. All copy is used verbatim from the approved brief.

### The five projects

| # | Project title | Artwork shown |
|---|---------------|---------------|
| 01 | Beybee Pharmacy – Promotional Designs | Customer Service Week · Welcome to August · Unicity Balance & Unimate · Urifar Plus |
| 02 | Beybee Pharmacy – Health Awareness Campaigns | Breast Cancer Awareness · World Patient Safety Day |
| 03 | Beybee Pharmacy – Motion Graphics | Unicity Product Promotional Animation · Urifar Plus Product Animation · Breast Cancer Warning Signs Educational Animation |
| 04 | Rokmer Pharma – Animated Advertisements | Rokmer Pharma Advertisement (motion preview + logo still) |
| 05 | Vitavege Health – Digital Health Designs | App Introduction · Nutrition Scanner · Learn · Recipe · Cervical Cancer Awareness · World Malaria Day |

The first two to four designs per project are shown by default; **View All Projects** expands the grid to the complete set of 16 artworks (button becomes **Show Less**). The same progressive pattern applies to **More About Me**, which reveals the remaining two paragraphs of the approved quote.

Rokmer Pharma is on the approved project list; only the supplied animation and logo still exist for it, so nothing further has been invented.

---

## Repository structure

```
├── index.html                     one-page markup (approved copy, semantic sections)
├── vite.config.js                 relative base, allowed preview hosts
├── src/
│   ├── styles.css                 design tokens, layout, components, motion, responsive rules
│   └── main.js                    header state, scroll-spy, menu, reveal, expanders, motion, lightbox
├── public/                        everything served verbatim by Vite (and copied into dist/)
│   ├── fonts/                     self-hosted woff2 (Instrument Serif, Instrument Sans, JetBrains Mono)
│   ├── images/beybee/             Beybee Pharmacy stills (WebP + JPG)
│   ├── images/vitavege/           Vitavege Health stills (WebP + JPG)
│   ├── images/profile/            professional portrait (WebP + JPG)
│   ├── videos/beybee/             motion previews: MP4 + poster (WebP/JPG)
│   ├── videos/rokmer/             Rokmer Pharma advertisement: MP4 + poster
│   ├── favicon.svg
│   └── og-image.jpg               social sharing card (1200×630)
├── assets/                        source material (not deployed)
│   ├── stills/                    original JPEG stills extracted from the brief PDF
│   └── motion/                    original animated GIF previews (+ drop `*-original.mp4` here when available)
├── scripts/
│   ├── prepare-assets.py          stills → web-optimised WebP/JPG
│   └── build-motion.sh            motion sources → MP4 (H.264, yuv420p, faststart, no audio) + posters
├── docs/
│   ├── KofiGraphix_ArenaAI_Website_Brief_and_Portfolio.pdf   approved brief
│   └── design-references/         the three supplied style reference notes
└── .github/workflows/deploy-pages.yml
```

---

## Asset pipeline

**Stills** — the approved portfolio images were extracted from the brief PDF and saved as source JPEGs in `assets/stills/`. `scripts/prepare-assets.py` writes a WebP + JPG pair per artwork into `public/images/<client>/` at sensible maximum dimensions (1080–1200px on the long edge).

**Motion** — the four animated pieces are supplied as GIF previews (originals in `assets/motion/`). `scripts/build-motion.sh` transcodes each to `public/videos/<client>/<name>.mp4`:

- H.264 (`libx264`, `-profile:v high`, `-crf 25`, `-preset slow`), `yuv420p`, `-movflags +faststart`, no audio track
- Even dimensions via `scale=trunc(iw/2)*2:trunc(ih/2)*2`
- A poster image (`-poster.webp` and `-poster.jpg`) taken from a chosen expressive frame

**Using the original MP4 files.** When the original MP4 export for a motion piece becomes available, drop it into `assets/motion/` named `<name>-original.mp4` (for example `urifar-plus-product-animation-original.mp4`, `unicity-product-promotional-animation-original.mp4`, `breast-cancer-warning-signs-animation-original.mp4`, `rokmer-pharma-animation-original.mp4`) and re-run `npm run assets:motion`. The script prefers the original MP4 over the GIF when it exists, re-encodes it with the same web settings and regenerates the poster. No other changes are required.

### How motion is implemented on the page

- Each piece is a real `<video muted loop playsinline preload="none" poster="…">` inside a fixed-ratio frame — no controls in the grid
- The video file is **not requested on page load**: `data-src` is promoted to `src` only when the card approaches the viewport (`IntersectionObserver`, 260px margin)
- Playback starts muted and loops while at least 35% of the card is visible; it pauses when scrolled away and when the browser tab is hidden
- A small play/pause pill per card gives keyboard and touch users explicit control (`aria-pressed`, descriptive `aria-label`)
- `prefers-reduced-motion` users get the poster frame and no autoplay
- Posters are tiny (4–23 KB WebP), and the four MP4s together total ~264 KB

---

## Design direction

Editorial and image-led, synthesising the supplied references without copying any of them:

- **Palette** — warm paper (`#f2eee3`), deep ink (`#111711`), clinical pine (`#1c6650`) and mint (`#b9efcf`) accents; card surfaces (`#fbf9f3`) for the Rokmer spread
- **Typography** — Instrument Serif for display statements (including a single italic pine phrase per headline), Instrument Sans for reading, JetBrains Mono for annotation labels and captions. Self-hosted woff2, `font-display: swap`, preloaded for the two primary faces
- **Layout** — generous whitespace, 1360px container, hairline dividers, a dark *Motion Graphics* sheet, a light Rokmer spread, a dark rounded About panel, a quiet CTA band and a deep footer with an outlined wordmark
- **Motion** — hero entrance, reveal-on-scroll (with a scroll-sweep safety net so content is never left hidden), a discipline ticker, subtle image hover zoom, animated underline links. Everything respects `prefers-reduced-motion`
- **Artwork presentation** — artworks sit on the paper canvas with 5px corners, proportional columns (each row bottom-aligns the prints) and no cropping of design details. Stills open in an accessible `<dialog>` lightbox with previous/next, arrow-key support, captions and focus return
- **Accessibility** — skip link, landmark regions, visible focus rings, descriptive alt text for every artwork, `aria-expanded` on expanders and the menu, 44px+ touch targets, and text contrast checked against the paper and dark surfaces

---

## Deployment

`.github/workflows/deploy-pages.yml` builds the site with `npm ci && npm run build` and publishes `dist/` to GitHub Pages on every push to `main` (and on manual dispatch).

To enable it once in the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The production build is fully static and uses relative asset URLs (`base: './'`), so it also works from any sub-path or plain static host.

---

## Copy and content rules

- Use only the approved copy from the brief. Do not invent project names, outcomes, client details, testimonials, metrics or descriptions.
- If a required asset is missing, leave a clearly identified placeholder and request the asset rather than fabricating one.
- Keep to one homepage: no additional pages or features.
