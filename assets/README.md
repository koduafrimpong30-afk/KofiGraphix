# Source assets

Original, full-quality material used to generate the web-optimised files in `public/`.

```
assets/
├── stills/    JPEG artworks extracted from docs/KofiGraphix_ArenaAI_Website_Brief_and_Portfolio.pdf
└── motion/    animated GIF previews supplied for the four motion pieces
```

## Still artwork → `public/images/`

| Source (`assets/stills/`) | Output (`public/images/`) |
|---|---|
| `beybee-customer-service-week.jpeg` | `beybee/beybee-customer-service-week.{webp,jpg}` |
| `beybee-welcome-to-august.jpeg` | `beybee/beybee-welcome-to-august.{webp,jpg}` |
| `beybee-unicity-product-advert.jpeg` | `beybee/beybee-unicity-product-advert.{webp,jpg}` |
| `beybee-urifar-plus-product-advert.jpeg` | `beybee/beybee-urifar-plus-product-advert.{webp,jpg}` |
| `beybee-breast-cancer-awareness.jpeg` | `beybee/beybee-breast-cancer-awareness.{webp,jpg}` |
| `beybee-world-patient-safety-day.jpeg` | `beybee/beybee-world-patient-safety-day.{webp,jpg}` |
| `vitavege-app-introduction.jpeg` | `vitavege/vitavege-app-introduction.{webp,jpg}` |
| `vitavege-nutrition-scanner.jpeg` | `vitavege/vitavege-nutrition-scanner.{webp,jpg}` |
| `vitavege-learn-feature.jpeg` | `vitavege/vitavege-learn-feature.{webp,jpg}` |
| `vitavege-recipe-feature.jpeg` | `vitavege/vitavege-recipe-feature.{webp,jpg}` |
| `vitavege-cervical-cancer-awareness.jpeg` | `vitavege/vitavege-cervical-cancer-awareness.{webp,jpg}` |
| `vitavege-world-malaria-day.jpeg` | `vitavege/vitavege-world-malaria-day.{webp,jpg}` |
| `kofi-frimpong-kodua-portrait.jpeg` | `profile/kofi-frimpong-kodua-portrait.{webp,jpg}` |

Regenerate with `npm run assets:stills` (Python 3 + Pillow).

## Motion previews → `public/videos/`

| Source (`assets/motion/`) | Output (`public/videos/`) | Poster frame |
|---|---|---|
| `unicity-product-promotional-animation.gif` | `beybee/unicity-product-promotional-animation.mp4` + poster | frame 33 |
| `urifar-plus-product-animation.gif` | `beybee/urifar-plus-product-animation.mp4` + poster | frame 29 |
| `breast-cancer-warning-signs-animation.gif` | `beybee/breast-cancer-warning-signs-animation.mp4` + poster | frame 34 |
| `rokmer-pharma-animation.gif` | `rokmer/rokmer-pharma-animation.mp4` + poster | frame 7 |

### When the original MP4 exports are available

Drop each original export into `assets/motion/` alongside its GIF using the suffix `-original.mp4`, keeping the same base name:

```
assets/motion/unicity-product-promotional-animation-original.mp4
assets/motion/urifar-plus-product-animation-original.mp4
assets/motion/breast-cancer-warning-signs-animation-original.mp4
assets/motion/rokmer-pharma-animation-original.mp4
```

Then run `npm run assets:motion`. The script prefers `*-original.mp4` over the GIF, re-encodes it to the same web settings (H.264, `yuv420p`, `faststart`, no audio) and regenerates the posters. Update the poster frame index in `scripts/build-motion.sh` if a different expressive frame suits the original better.

Regenerate with `npm run assets:motion` (ffmpeg + ImageMagick `convert`).
