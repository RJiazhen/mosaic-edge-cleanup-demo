import './styles.css'
import { drawArtwork } from './artwork.ts'
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DEFAULT_POINT,
  DEFAULT_TILE_SIZE,
  DEFAULT_ZOOM,
  MAX_ZOOM,
} from './constants.ts'
import { getCanvasContexts, requireElementById } from './dom.ts'
import { pointerToCanvasPoint, updateReadout } from './inspect.ts'
import {
  drawBlocks,
  drawClipped,
  drawFilled,
  rawRevealFromZoom,
  sampleBlockColors,
} from './mosaic.ts'
import {
  applyCanvasZoom,
  clampZoom,
  formatZoom,
  snapZoom,
  wheelZoomDelta,
} from './zoom.ts'

const [art, blocks, clipped, filled] = getCanvasContexts()
if (!art || !blocks || !clipped || !filled) {
  throw new Error('Expected four canvas contexts')
}

const canvases = [...document.querySelectorAll('canvas')] as HTMLCanvasElement[]
const frames = [...document.querySelectorAll('.canvas-frame')] as HTMLElement[]
const sizeInput = requireElementById<HTMLInputElement>('size')
const zoomInput = requireElementById<HTMLInputElement>('zoom')
const pxOutput = requireElementById<HTMLOutputElement>('px')
const zoomOutput = requireElementById<HTMLOutputElement>('zoomOut')
const resetButton = requireElementById<HTMLButtonElement>('reset')
const readout = requireElementById<HTMLElement>('readout')

const pixels = drawArtwork(art)
let point: [number, number] = [...DEFAULT_POINT]
let zoom = DEFAULT_ZOOM

/**
 * 刷新当前检查点的 Alpha 读数。
 */
const inspect = (): void => {
  updateReadout(readout, [art, blocks, clipped, filled], point)
}

/**
 * 同步缩放滑块、读数与各画布的 CSS 变换。
 */
const syncZoomUi = (): void => {
  zoomInput.value = String(zoom)
  zoomOutput.textContent = formatZoom(zoom)
  applyCanvasZoom(canvases, zoom, point, CANVAS_WIDTH, CANVAS_HEIGHT)
}

/**
 * 按当前控件重绘方格、裁切与补缺画布。
 */
const draw = (): void => {
  const tileSize = Number(sizeInput.value)
  const rawReveal = rawRevealFromZoom(zoom, MAX_ZOOM, DEFAULT_ZOOM)
  pxOutput.textContent = `${tileSize} px`
  zoomOutput.textContent = formatZoom(zoom)

  const colorGrid = sampleBlockColors(pixels, CANVAS_WIDTH, CANVAS_HEIGHT, tileSize)
  drawBlocks(blocks, colorGrid, tileSize)
  drawClipped(clipped, blocks.canvas, art.canvas, rawReveal)
  drawFilled(filled, blocks.canvas, art.canvas, rawReveal)
  inspect()
}

/**
 * 设置缩放，更新 UI，并重绘依赖露出程度的面板。
 */
const setZoom = (nextZoom: number): void => {
  zoom = snapZoom(clampZoom(nextZoom))
  syncZoomUi()
  draw()
}

/**
 * 从视口框架中取出画布，供坐标换算。
 */
const canvasInFrame = (frame: HTMLElement): HTMLCanvasElement => {
  const canvas = frame.querySelector('canvas')
  if (!canvas) {
    throw new Error('Canvas frame is missing a canvas')
  }
  return canvas
}

/**
 * 根据框架内点击更新检查点，并刷新缩放原点。
 */
const onFrameClick = (event: MouseEvent): void => {
  const frame = event.currentTarget as HTMLElement
  const canvas = canvasInFrame(frame)
  point = pointerToCanvasPoint(event, canvas, CANVAS_WIDTH, CANVAS_HEIGHT)
  applyCanvasZoom(canvases, zoom, point, CANVAS_WIDTH, CANVAS_HEIGHT)
  inspect()
}

/**
 * 在画布框架上滚轮缩放，并阻止页面滚动。
 */
const onFrameWheel = (event: WheelEvent): void => {
  event.preventDefault()
  const delta = wheelZoomDelta(event)
  if (delta === 0) {
    return
  }
  setZoom(zoom + delta)
}

/**
 * 恢复默认格子宽度、缩放与检查点，然后重绘。
 */
const onReset = (): void => {
  sizeInput.value = String(DEFAULT_TILE_SIZE)
  zoom = DEFAULT_ZOOM
  point = [...DEFAULT_POINT]
  syncZoomUi()
  draw()
}

/**
 * 从滑块读取缩放并重绘。
 */
const onZoomInput = (): void => {
  setZoom(Number(zoomInput.value))
}

for (const frame of frames) {
  frame.addEventListener('click', onFrameClick)
  frame.addEventListener('wheel', onFrameWheel, { passive: false })
}

sizeInput.addEventListener('input', draw)
zoomInput.addEventListener('input', onZoomInput)
resetButton.addEventListener('click', onReset)

syncZoomUi()
draw()
