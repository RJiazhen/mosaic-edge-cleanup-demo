# Mosaic Edge Cleanup Demo

Interactive Canvas 2D demo comparing `destination-in` (clip-only) vs. `source-atop` (gap-fill + clip) for cleaning up jagged edges and missing thin strokes on rectangular-tile mosaics.

Originally built as a companion demo for the poster-wall mosaic in [miku-concert-stats](https://miku-concert-stats.rjiazhen.top/series/wall).

## What It Demonstrates

1. **Artwork (`artwork`)** — A procedural leaf with a transparent background, curved blade, sharp tip, and thin stem.
2. **Tile Mosaic (`blocks`)** — Rectangular tiles filled when a block's opaque-pixel majority passes the threshold, using that block's average RGB (no shade jitter). Shows protruding corners at the tip and missing pixels along the thin stem.
3. **Clip Only (`destination-in`)** — Clips protruding corners cleanly against the artwork's alpha, but leaves gaps where no tile landed. Scaling up crossfades toward the raw un-clipped mosaic.
4. **Fill Gaps & Clip (`source-atop`)** — Draws the artwork underneath and composites the tiles on top with `source-atop`, preserving the exact outer silhouette while filling missing gaps with the original artwork. Scaling up fades out the original artwork so only the un-clipped tile pattern remains.

## Controls

- Adjust **格子宽度** (tile width) and **缩放** (zoom, `1.0×`–`4.0×`).
- Scroll the mouse wheel over any canvas to zoom (page scroll is prevented while the pointer is over a canvas).
- Click anywhere on any of the four canvases to compare the alpha value (`0–255`) at that exact coordinate; zoom is anchored on the inspect point.
- Use **恢复默认** to reset tile size, zoom, and the inspect point.

## Local development

Requires [Node.js](https://nodejs.org/) 20+ and [pnpm](https://pnpm.io/).

```bash
pnpm install
pnpm dev
```

Then open the URL printed by Vite (typically `http://localhost:5173`).

Useful scripts:

| Script | Command | Description |
|--------|---------|-------------|
| Dev | `pnpm dev` | Vite HMR server |
| Typecheck | `pnpm run typecheck` | `tsc --noEmit` |
| Build | `pnpm run build` | Typecheck + production build → `dist/` |
| Preview | `pnpm preview` | Serve the production build locally |
| Deploy | `pnpm run deploy` | Build, then deploy with Wrangler |

## Ship to Cloudflare Workers

This project is an **assets-only** Worker: Vite builds static files into `dist/`, and Wrangler uploads them via Workers [Static Assets](https://developers.cloudflare.com/workers/static-assets/) (`wrangler.jsonc` → `assets.directory`).

### Option A — Wrangler CLI

1. Log in once: `pnpm exec wrangler login`
2. Deploy:

```bash
pnpm run deploy
```

Equivalent steps: `pnpm run build` then `pnpm exec wrangler deploy`.

Validate packaging without uploading (no Cloudflare auth required for the local dry run in most setups):

```bash
pnpm run build
pnpm exec wrangler deploy --dry-run
```

### Option B — Git-connected Workers Builds

1. In the Cloudflare dashboard, create or open a Worker and connect this GitHub repository ([Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)).
2. Suggested build settings:
   - **Install command:** `pnpm install`
   - **Build command:** `pnpm run build`
   - **Deploy command:** `npx wrangler deploy` (or `pnpm exec wrangler deploy`)
3. Push to your production branch; Cloudflare builds `dist/` and deploys using `wrangler.jsonc`.

Do not commit account IDs, API tokens, or `.dev.vars` secrets. Auth for CLI deploys uses `wrangler login` or environment credentials on the CI side.

## Project layout

```
index.html          # Vite HTML entry (Chinese UI shell)
src/
  main.ts           # Controls + redraw orchestration
  styles.css        # Original visual design
  artwork.ts        # Procedural leaf
  mosaic.ts         # Blocks / destination-in / source-atop + zoom reveal
  zoom.ts           # Zoom helpers + CSS scale sync
  inspect.ts        # Click-to-inspect alpha readout
  constants.ts
  dom.ts
wrangler.jsonc      # Workers Static Assets config
docs/architecture.md
```
