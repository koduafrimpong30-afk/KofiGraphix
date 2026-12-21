#!/usr/bin/env python3
"""
KofiGraphix still-asset pipeline.

Reads the approved source stills in  assets/stills/  (extracted from the brief
PDF, docs/KofiGraphix_ArenaAI_Website_Brief_and_Portfolio.pdf) and writes
web-optimised WebP + JPG pairs into  public/images/<client>/.

Run with:  python3 scripts/prepare-assets.py
"""
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "stills")
PUBLIC = os.path.join(ROOT, "public")

# basename, output subfolder, max longest edge
STILLS = [
    # Beybee Pharmacy — square 1:1 campaign designs
    ("beybee-customer-service-week",        "beybee",   1080),
    ("beybee-welcome-to-august",            "beybee",   1080),
    ("beybee-breast-cancer-awareness",      "beybee",   1080),
    ("beybee-world-patient-safety-day",     "beybee",   1080),
    ("beybee-unicity-product-advert",       "beybee",   1080),
    ("beybee-urifar-plus-product-advert",   "beybee",   1080),
    # Vitavege Health — 4:5, 9:16 and 1:1 designs
    ("vitavege-app-introduction",           "vitavege", 1200),
    ("vitavege-nutrition-scanner",          "vitavege", 1100),
    ("vitavege-learn-feature",              "vitavege", 1100),
    ("vitavege-recipe-feature",             "vitavege", 1100),
    ("vitavege-cervical-cancer-awareness",  "vitavege", 1080),
    ("vitavege-world-malaria-day",          "vitavege", 1080),
    # Personal branding
    ("kofi-frimpong-kodua-portrait",        "profile",  1100),
]


def main():
    for base, sub, edge in STILLS:
        src = os.path.join(SRC, base + ".jpeg")
        if not os.path.exists(src):
            print("MISSING", src)
            continue
        im = Image.open(src).convert("RGB")
        w, h = im.size
        scale = edge / max(w, h)
        if scale < 1:
            im = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
        out_dir = os.path.join(PUBLIC, "images", sub)
        os.makedirs(out_dir, exist_ok=True)
        webp = os.path.join(out_dir, base + ".webp")
        jpg = os.path.join(out_dir, base + ".jpg")
        im.save(webp, "WEBP", quality=82, method=6)
        im.save(jpg, "JPEG", quality=86, optimize=True, progressive=True, subsampling=1)
        print(f"{base}: {im.size[0]}x{im.size[1]}  webp={os.path.getsize(webp)//1024}KB  jpg={os.path.getsize(jpg)//1024}KB")


if __name__ == "__main__":
    sys.exit(main())
