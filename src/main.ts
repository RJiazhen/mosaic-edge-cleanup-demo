import './styles.css'
import { drawArtwork } from './artwork.ts'
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DEFAULT_OPACITY,
  DEFAULT_POINT,
  DEFAULT_TILE_SIZE,
} from './constants.ts'
import { getCanvasContexts, requireElementById } from './dom.ts'
import { pointerToCanvasPoint, updateReadout } from './inspect.ts'
import { drawBlocks, drawClipped, drawFilled } from './mosaic.ts'

const [art, blocks, clipped, filled] = getCanvasContexts()
if (!art || !blocks || !clipped || !filled) {
  throw new Error('Expected four canvas contexts')
}

const sizeInput = requireElementById<HTMLInputElement>('size')
const opacityInput = requireElementById<HTMLInputElement>('opacity')
const pxOutput = requireElementById<HTMLOutputElement>('px')
const pctOutput = requireElementById<HTMLOutputElement>('pct')
const resetButton = requireElementById<HTMLButtonElement>('reset')
const readout = requireElementById<HTMLElement>('readout')

const pixels = drawArtwork(art)
let point: [number, number] = [...DEFAULT_POINT]

/**
 * Refreshes the alpha readout for the current inspect point.
 */
const inspect = (): void => {
  updateReadout(readout, [art, blocks, clipped, filled], point)
}

/**
 * Redraws the mosaic, clipped, and filled canvases from the current controls.
 */
const draw = (): void => {
  const tileSize = Number(sizeInput.value)
  pxOutput.textContent = `${tileSize} px`
  pctOutput.textContent = `${opacityInput.value}%`

  drawBlocks(blocks, pixels, tileSize)
  drawClipped(clipped, blocks.canvas, art.canvas)
  drawFilled(filled, art.canvas, blocks.canvas, Number(opacityInput.value))
  inspect()
}

/**
 * Updates the inspect point from a canvas click and refreshes the readout.
 */
const onCanvasClick = (event: MouseEvent): void => {
  const canvas = event.currentTarget as HTMLCanvasElement
  point = pointerToCanvasPoint(event, canvas, CANVAS_WIDTH, CANVAS_HEIGHT)
  inspect()
}

/**
 * Restores default slider values and the default inspect point, then redraws.
 */
const onReset = (): void => {
  sizeInput.value = String(DEFAULT_TILE_SIZE)
  opacityInput.value = String(DEFAULT_OPACITY)
  point = [...DEFAULT_POINT]
  draw()
}

for (const canvas of document.querySelectorAll('canvas')) {
  canvas.addEventListener('click', onCanvasClick)
}

sizeInput.addEventListener('input', draw)
opacityInput.addEventListener('input', draw)
resetButton.addEventListener('click', onReset)

draw()
