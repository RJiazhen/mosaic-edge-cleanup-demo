import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants.ts'

/**
 * 按 tileSize 对像素做块级采样：不透明像素过半则取平均色，否则为 null。
 */
export const sampleBlockColors = (
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  tileSize: number,
): (string | null)[][] => {
  const cols = Math.floor(width / tileSize)
  const rows = Math.floor(height / tileSize)
  const grid = Array.from({ length: rows }, () => Array<string | null>(cols).fill(null))
  const totalPixels = tileSize * tileSize

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const startX = col * tileSize
      const startY = row * tileSize
      let r = 0
      let g = 0
      let b = 0
      let opaqueCount = 0

      for (let dy = 0; dy < tileSize; dy++) {
        for (let dx = 0; dx < tileSize; dx++) {
          const i = 4 * ((startY + dy) * width + (startX + dx))
          if (pixels[i + 3]! < 128) {
            continue
          }
          opaqueCount++
          r += pixels[i]!
          g += pixels[i + 1]!
          b += pixels[i + 2]!
        }
      }

      if (opaqueCount * 2 < totalPixels) {
        continue
      }

      const avgR = Math.round(r / opaqueCount)
      const avgG = Math.round(g / opaqueCount)
      const avgB = Math.round(b / opaqueCount)
      grid[row]![col] = `rgb(${avgR},${avgG},${avgB})`
    }
  }

  return grid
}

/**
 * 清空画布，按 colorGrid 绘制每个非空格子。
 */
export const drawBlocks = (
  ctx: CanvasRenderingContext2D,
  colorGrid: (string | null)[][],
  tileSize: number,
): void => {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  for (let row = 0; row < colorGrid.length; row++) {
    const cols = colorGrid[row]!
    for (let col = 0; col < cols.length; col++) {
      const color = cols[col]
      if (color == null) {
        continue
      }
      ctx.fillStyle = color
      ctx.fillRect(col * tileSize, row * tileSize, tileSize, tileSize)
    }
  }
}

/**
 * 将缩放比例映射为未裁边方格的露出程度（0–1）。
 * 1.0× 时完全显示去毛刺结果；最大缩放时只显示原始方格。
 */
export const rawRevealFromZoom = (zoom: number, maxZoom: number, minZoom = 1): number => {
  if (maxZoom <= minZoom) {
    return 0
  }
  return Math.min(1, Math.max(0, (zoom - minZoom) / (maxZoom - minZoom)))
}

/**
 * 用 destination-in 按原图裁切方格。
 * rawReveal 升高时逐渐叠上未裁边的 blocks。
 */
export const drawClipped = (
  ctx: CanvasRenderingContext2D,
  blocksCanvas: HTMLCanvasElement,
  artCanvas: HTMLCanvasElement,
  rawReveal = 0,
): void => {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  // 完全露出原始方格
  if (rawReveal >= 1) {
    ctx.drawImage(blocksCanvas, 0, 0)
    return
  }

  // 缩放过渡：裁切结果 + 按比例叠原始方格
  if (rawReveal > 0) {
    ctx.save()
    ctx.drawImage(blocksCanvas, 0, 0)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(artCanvas, 0, 0)
    ctx.restore()

    ctx.save()
    ctx.globalAlpha = rawReveal
    ctx.drawImage(blocksCanvas, 0, 0)
    ctx.restore()
    return
  }

  // 纯裁切
  ctx.save()
  ctx.drawImage(blocksCanvas, 0, 0)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.drawImage(artCanvas, 0, 0)
  ctx.restore()
}

/**
 * 用 source-atop 在原图上叠方格，缺口露原图、外轮廓贴合 Alpha。
 * rawReveal 升高时原图淡出，只留未裁边方格。
 */
export const drawFilled = (
  ctx: CanvasRenderingContext2D,
  blocksCanvas: HTMLCanvasElement,
  artCanvas: HTMLCanvasElement,
  rawReveal = 0,
): void => {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  // 完全露出原始方格
  if (rawReveal >= 1) {
    ctx.drawImage(blocksCanvas, 0, 0)
    return
  }

  // 缩放过渡：淡化原图叠色块，再叠原始方格
  if (rawReveal > 0) {
    ctx.save()
    ctx.globalAlpha = 1 - rawReveal
    ctx.drawImage(artCanvas, 0, 0)
    ctx.globalCompositeOperation = 'source-atop'
    ctx.globalAlpha = 1
    ctx.drawImage(blocksCanvas, 0, 0)
    ctx.restore()

    ctx.save()
    ctx.globalAlpha = rawReveal
    ctx.drawImage(blocksCanvas, 0, 0)
    ctx.restore()
    return
  }

  // 纯 source-atop 去毛刺
  ctx.save()
  ctx.drawImage(artCanvas, 0, 0)
  ctx.globalCompositeOperation = 'source-atop'
  ctx.drawImage(blocksCanvas, 0, 0)
  ctx.restore()
}
