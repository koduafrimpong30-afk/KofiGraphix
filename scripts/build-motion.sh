#!/usr/bin/env bash
# Build web-friendly motion previews for the KofiGraphix portfolio.
#
# Sources live in assets/motion/:
#   * <name>-original.mp4  (preferred, if the original video is available)
#   * <name>.gif           (supplied animated preview — always present)
#   * <name>-original <captured frame> if the source is unavailable
#
# Outputs into public/videos/<client>/:
#   <name>.mp4           H.264 + yuv420p, faststart, no audio track (muted loop)
#   <name>-poster.webp   poster frame taken from the animation
#   <name>-poster.jpg    poster fallback
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FFMPEG="${FFMPEG:-ffmpeg}"
CONVERT="${CONVERT:-convert}"

# "client/name|poster-frame-index"
PIECES=(
  "beybee/urifar-plus-product-animation|29"
  "beybee/unicity-product-promotional-animation|33"
  "beybee/breast-cancer-warning-signs-animation|34"
  "rokmer/rokmer-pharma-animation|7"
)

for entry in "${PIECES[@]}"; do
  rel="${entry%%|*}"
  frame="${entry##*|}"
  client="$(dirname "$rel")"
  name="$(basename "$rel")"

  out_dir="$ROOT/public/videos/$client"
  mkdir -p "$out_dir"

  original="$ROOT/assets/motion/$name-original.mp4"
  gif="$ROOT/assets/motion/$name.gif"

  if [[ -f "$original" ]]; then
    echo "→ $name: using original MP4 ($original)"
    poster_src="$original"
  elif [[ -f "$gif" ]]; then
    echo "→ $name: transcoding supplied animated GIF preview"
    poster_src="$gif"
  else
    echo "!! missing source for $name (expected $original or $gif)" >&2
    continue
  fi

  "$FFMPEG" -y -loglevel error -i "$poster_src" \
    -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p" \
    -c:v libx264 -profile:v high -crf 25 -preset slow -movflags +faststart -an \
    "$out_dir/$name.mp4"

  # Poster image from an expressive frame of the animation
  tmp_png="$(mktemp /tmp/kofigraphix-poster-XXXXXX.png)"
  "$FFMPEG" -y -loglevel error -i "$poster_src" \
    -vf "select=eq(n\\,$frame)" -frames:v 1 "$tmp_png"
  if [[ -s "$tmp_png" ]]; then
    "$CONVERT" "$tmp_png" -strip -quality 82 "$out_dir/$name-poster.webp"
    "$CONVERT" "$tmp_png" -strip -quality 84 -interlace JPEG "$out_dir/$name-poster.jpg"
  else
    echo "!! poster frame $frame not found for $name" >&2
  fi
  rm -f "$tmp_png"
done

echo
echo "Rendered motion previews:"
ls -lh "$ROOT"/public/videos/*/*.mp4 "$ROOT"/public/videos/*/*-poster.webp
