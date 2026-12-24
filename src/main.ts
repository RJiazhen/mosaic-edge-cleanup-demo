import './styles.css'
import { drawArtwork } from './artwork.ts'
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DEFAULT_OPACITY,
  DEFAULT_POINT,
  DEFAULT_TILE_SIZE,
  DEFAULT_ZOOM,
  MAX_ZOOM,
} from './constants.ts'
import { getCanvasContexts, requireElementById } from './dom.ts'
import { pointerToCanvasPoint, updateReadout } from './inspect.ts'
import { drawBlocks, drawClipped, drawFilled, rawRevealFromZoom } from './mosaic.ts'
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
const opacityInput = requireElementById<HTMLInputElement>('opacity')
const zoomInput = requireElementById<HTMLInputElement>('zoom')
const pxOutput = requireElementById<HTMLOutputElement>('px')
const pctOutput = requireElementById<HTMLOutputElement>('pct')
const zoomOutput = requireElementById<HTMLOutputElement>('zoomOut')
const resetButton = requireElementById<HTMLButtonElement>('reset')
const readout = requireElementById<HTMLElement>('readout')

const pixels = drawArtwork(art)
let point: [number, number] = [...DEFAULT_POINT]
let zoom = DEFAULT_ZOOM

/**
 * Refreshes the alpha readout for the current inspect point.
 */
const inspect = (): void => {
  updateReadout(readout, [art, blocks, clipped, filled], point)
}

/**
 * Syncs the zoom slider, readout, and CSS transforms with the current zoom state.
 */
const syncZoomUi = (): void => {
  zoomInput.value = String(zoom)
  zoomOutput.textContent = formatZoom(zoom)
  applyCanvasZoom(canvases, zoom, point, CANVAS_WIDTH, CANVAS_HEIGHT)
}

/**
 * Redraws the mosaic, clipped, and filled canvases from the current controls.
 */
const draw = (): void => {
  const tileSize = Number(sizeInput.value)
  const rawReveal = rawRevealFromZoom(zoom, MAX_ZOOM, DEFAULT_ZOOM)
  pxOutput.textContent = `${tileSize} px`
  pctOutput.textContent = `${opacityInput.value}%`
  zoomOutput.textContent = formatZoom(zoom)

  drawBlocks(blocks, pixels, tileSize)
  drawClipped(clipped, blocks.canvas, art.canvas, rawReveal)
  drawFilled(filled, art.canvas, blocks.canvas, Number(opacityInput.value), rawReveal)
  inspect()
}

/**
 * Sets zoom, updates UI, and redraws panels that depend on the cleanup reveal.
 */
const setZoom = (nextZoom: number): void => {
  zoom = snapZoom(clampZoom(nextZoom))
  syncZoomUi()
  draw()
}

/**
 * Resolves the canvas inside a viewport frame for coordinate mapping.
 */
const canvasInFrame = (frame: HTMLElement): HTMLCanvasElement => {
  const canvas = frame.querySelector('canvas')
  if (!canvas) {
    throw new Error('Canvas frame is missing a canvas')
  }
  return canvas
}

/**
 * Updates the inspect point from a click in a canvas frame and refreshes zoom origin.
 */
const onFrameClick = (event: MouseEvent): void => {
  const frame = event.currentTarget as HTMLElement
  const canvas = canvasInFrame(frame)
  point = pointerToCanvasPoint(event, canvas, CANVAS_WIDTH, CANVAS_HEIGHT)
  applyCanvasZoom(canvases, zoom, point, CANVAS_WIDTH, CANVAS_HEIGHT)
  inspect()
}

/**
 * Zooms with the mouse wheel over a canvas frame without scrolling the page.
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
 * Restores default slider values, zoom, and the default inspect point, then redraws.
 */
const onReset = (): void => {
  sizeInput.value = String(DEFAULT_TILE_SIZE)
  opacityInput.value = String(DEFAULT_OPACITY)
  zoom = DEFAULT_ZOOM
  point = [...DEFAULT_POINT]
  syncZoomUi()
  draw()
}

/**
 * Reads zoom from the range input and redraws.
 */
const onZoomInput = (): void => {
  setZoom(Number(zoomInput.value))
}

for (const frame of frames) {
  frame.addEventListener('click', onFrameClick)
  frame.addEventListener('wheel', onFrameWheel, { passive: false })
}

sizeInput.addEventListener('input', draw)
opacityInput.addEventListener('input', draw)
zoomInput.addEventListener('input', onZoomInput)
resetButton.addEventListener('click', onReset)

syncZoomUi()
draw()
