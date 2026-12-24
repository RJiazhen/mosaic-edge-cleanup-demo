# Architecture

## Overview

`mosaic-edge-cleanup-demo` is a static Canvas 2D educational demo. It compares four rendering stages for rectangular-tile mosaics: original artwork alpha, majority-opaque block-averaged tiles, `destination-in` clip-only cleanup, and `source-atop` gap-fill + clip.

The app is a Vite + TypeScript SPA with no backend. Production output in `dist/` is deployed to Cloudflare Workers as [Static Assets](https://developers.cloudflare.com/workers/static-assets/) (assets-only Worker, no custom `fetch` handler).

## Modules

| Path | Responsibility |
|------|----------------|
| `index.html` | Page shell: Chinese copy, controls, four canvases, readout region |
| `src/main.ts` | Bootstraps contexts, wires sliders / zoom / reset / click-to-inspect, orchestrates redraw |
| `src/styles.css` | Visual design (layout, controls, clipped zoom frames, checkerboard background) |
| `src/constants.ts` | Shared canvas size, zoom range, and default control values |
| `src/dom.ts` | Safe DOM / canvas context helpers |
| `src/artwork.ts` | Procedural leaf artwork + pixel buffer for alpha sampling |
| `src/mosaic.ts` | Block color sampling, tile draw, `destination-in` clip, `source-atop` fill, zoom-driven raw reveal |
| `src/zoom.ts` | Zoom clamp/snap/format helpers and synced CSS scale transforms |
| `src/inspect.ts` | Click → bitmap coordinate mapping and alpha readout text |
| `wrangler.jsonc` | Workers name, compatibility date, assets directory (`./dist`), and an empty `previews` block for branch Preview deploys |

## Data flow

1. On load, `drawArtwork` paints the leaf once and captures `ImageData` pixels.
2. Slider / zoom / reset events call `draw`, which:
   - `sampleBlockColors` → average RGB per tile (null when opaque pixels are under half) → `drawBlocks`
   - composites `blocks` ∩ artwork → `clipped` (`destination-in`), then crossfades toward raw `blocks` by zoom
   - composites artwork then tiles → `filled` (`source-atop`); as zoom rises, fades out that artwork composite and reveals raw `blocks` (no original image at full zoom)
3. Zoom (slider or wheel over a canvas frame) scales all four canvases around the inspect point via CSS `transform`, while `pointerToCanvasPoint` keeps click mapping accurate through `getBoundingClientRect`.
4. Canvas-frame clicks update the shared inspect point (and zoom origin); `updateReadout` reads alpha at that point from all four contexts.

## Tech choices

- **Vite + TypeScript + pnpm** — minimal formal frontend toolchain; no framework required for a single-page canvas demo.
- **Workers Static Assets** — `assets.directory: "./dist"` with no Worker `main`; Wrangler uploads the Vite build. Keeps dependencies smaller than adding `@cloudflare/vite-plugin` for an assets-only site.
- **Arrow functions** — project convention for all TS/JS declarations.

## Run / build / deploy

```bash
pnpm install
pnpm dev          # Vite local server
pnpm run build    # typecheck + Vite production build → dist/
pnpm run deploy   # build + wrangler deploy
```

Git-connected [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/): build command `pnpm run build`, production deploy command `npx wrangler deploy` (or `pnpm exec wrangler deploy`). Non-production branches use `npx wrangler preview`, which requires the top-level `previews` block in `wrangler.jsonc`. Preview URLs are public unless Cloudflare Access is configured.
