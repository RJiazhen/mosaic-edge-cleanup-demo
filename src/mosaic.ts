import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants.ts'

/**
 * Fills rectangular tiles wherever a tile center lands inside the artwork alpha.
 * Producing corners stick out past the silhouette; thin stems may be missed entirely.
 */
export const drawBlocks = (
  blocks: CanvasRenderingContext2D,
  pixels: Uint8ClampedArray,
  tileSize: number,
): void => {
  const w = CANVAS_WIDTH
  const h = CANVAS_HEIGHT
  blocks.clearRect(0, 0, w, h)

  for (let y = 0; y < h; y += tileSize) {
    for (let x = 0; x < w; x += tileSize) {
      const cx = x + tileSize / 2
      const cy = y + tileSize / 2
      if (cx >= w || cy >= h) {
        continue
      }

      const i = 4 * (cy * w + cx)
      if (pixels[i + 3]! < 128) {
        continue
      }

      const shade = (((x / tileSize) * 7 + (y / tileSize) * 13) % 5 - 2) * 8
      const rgb = [0, 1, 2].map((k) => pixels[i + k]! + shade)
      blocks.fillStyle = `rgb(${rgb.join(',')})`
      blocks.fillRect(x, y, tileSize, tileSize)
    }
  }
}

/**
 * Maps zoom scale to how much of the raw un-clipped mosaic is revealed (0–1).
 * At 1.0× the edge-cleaned composite is fully visible; at max zoom only raw tiles show.
 */
export const rawRevealFromZoom = (zoom: number, maxZoom: number, minZoom = 1): number => {
  if (maxZoom <= minZoom) {
    return 0
  }
  return Math.min(1, Math.max(0, (zoom - minZoom) / (maxZoom - minZoom)))
}

/**
 * Clips the mosaic against the artwork with `destination-in`.
 * Removes protruding corners but leaves transparent gaps where no tile landed.
 * When `rawReveal` > 0, crossfades toward the un-clipped `blocks` mosaic.
 */
export const drawClipped = (
  clipped: CanvasRenderingContext2D,
  blocksCanvas: HTMLCanvasElement,
  artCanvas: HTMLCanvasElement,
  rawReveal = 0,
): void => {
  clipped.save()
  clipped.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
  clipped.drawImage(blocksCanvas, 0, 0)
  clipped.globalCompositeOperation = 'destination-in'
  clipped.drawImage(artCanvas, 0, 0)
  clipped.restore()

  if (rawReveal <= 0) {
    return
  }

  clipped.save()
  clipped.globalAlpha = rawReveal
  clipped.drawImage(blocksCanvas, 0, 0)
  clipped.restore()
}

/**
 * Composites tiles over the artwork with `source-atop`.
 * At `rawReveal === 0`, gaps show the original artwork and the outer silhouette
 * matches the artwork alpha. As `rawReveal` rises, the artwork composite fades
 * out so only un-clipped mosaic tiles remain (no original image in gaps).
 */
export const drawFilled = (
  filled: CanvasRenderingContext2D,
  artCanvas: HTMLCanvasElement,
  blocksCanvas: HTMLCanvasElement,
  opacityPercent: number,
  rawReveal = 0,
): void => {
  filled.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  // Edge-cleaned source-atop layer, faded out as zoom reveals raw tiles.
  if (rawReveal < 1) {
    filled.save()
    filled.drawImage(artCanvas, 0, 0)
    filled.globalCompositeOperation = 'source-atop'
    filled.globalAlpha = opacityPercent / 100
    filled.drawImage(blocksCanvas, 0, 0)
    filled.restore()

    if (rawReveal > 0) {
      filled.save()
      filled.globalCompositeOperation = 'destination-in'
      filled.fillStyle = `rgba(0,0,0,${1 - rawReveal})`
      filled.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      filled.restore()
    }
  }

  // Un-clipped mosaic tiles fading in; at full reveal artwork is gone.
  if (rawReveal > 0) {
    filled.save()
    filled.globalAlpha = rawReveal
    filled.drawImage(blocksCanvas, 0, 0)
    filled.restore()
  }
}
