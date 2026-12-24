import { DEFAULT_ZOOM, MAX_ZOOM, ZOOM_STEP } from './constants.ts'

/**
 * Clamps a zoom scale into the supported slider range.
 */
export const clampZoom = (zoom: number): number =>
  Math.min(MAX_ZOOM, Math.max(DEFAULT_ZOOM, zoom))

/**
 * Snaps zoom to the slider step so wheel and range input stay in sync.
 */
export const snapZoom = (zoom: number): number => {
  const stepped = Math.round(zoom / ZOOM_STEP) * ZOOM_STEP
  return clampZoom(Number(stepped.toFixed(1)))
}

/**
 * Formats zoom for the control readout (e.g. `1.0×`).
 */
export const formatZoom = (zoom: number): string => `${zoom.toFixed(1)}×`

/**
 * Applies a synced CSS scale to every canvas, anchored on the inspect point.
 */
export const applyCanvasZoom = (
  canvases: Iterable<HTMLCanvasElement>,
  zoom: number,
  origin: readonly [number, number],
  canvasWidth: number,
  canvasHeight: number,
): void => {
  const [ox, oy] = origin
  const originX = `${(ox / canvasWidth) * 100}%`
  const originY = `${(oy / canvasHeight) * 100}%`
  const transform = zoom === 1 ? 'none' : `scale(${zoom})`

  for (const canvas of canvases) {
    canvas.style.transformOrigin = `${originX} ${originY}`
    canvas.style.transform = transform
  }
}

/**
 * Converts a wheel delta into a zoom delta (positive = zoom in).
 */
export const wheelZoomDelta = (event: WheelEvent): number => {
  const direction = event.deltaY < 0 ? 1 : event.deltaY > 0 ? -1 : 0
  return direction * ZOOM_STEP
}
