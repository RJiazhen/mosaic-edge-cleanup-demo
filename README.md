# Mosaic Edge Cleanup Demo

Interactive offline Canvas 2D demo comparing `destination-in` (clip-only) vs. `source-atop` (gap-fill + clip) for cleaning up jagged edges and missing thin strokes on rectangular-tile mosaics.

Originally built as a companion demo for the poster-wall mosaic in [miku-concert-stats](https://miku-concert-stats.rjiazhen.top/series/wall).

## What It Demonstrates

1. **Artwork (`artwork`)** — A procedural leaf with a transparent background, curved blade, sharp tip, and thin stem.
2. **Tile Mosaic (`blocks`)** — Rectangular tiles filled whenever a tile's center lands inside the leaf, showing protruding corners at the tip and missing pixels along the thin stem.
3. **Clip Only (`destination-in`)** — Clips protruding corners cleanly against the artwork's alpha, but leaves gaps where no tile landed.
4. **Fill Gaps & Clip (`source-atop`)** — Draws the artwork underneath and composites the tiles on top with `source-atop`, preserving the exact outer silhouette while filling missing gaps with the original artwork.

## Usage

Open `index.html` directly in any modern browser (no build step or external assets required):

- Adjust **格子宽度** (tile width) and **色块不透明度** (tile opacity).
- Click anywhere on any of the four canvases to compare the alpha value (`0–255`) at that exact coordinate.
