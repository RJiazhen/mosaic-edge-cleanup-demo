/**
 * Looks up a required element by id and throws if it is missing.
 */
export const requireElementById = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id)
  if (!el) {
    throw new Error(`Missing required element #${id}`)
  }
  return el as T
}

/**
 * Returns 2D contexts for every canvas on the page, with frequent pixel reads enabled.
 */
export const getCanvasContexts = (): CanvasRenderingContext2D[] => {
  const canvases = [...document.querySelectorAll('canvas')] as HTMLCanvasElement[]
  return canvases.map((canvas) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable')
    }
    return ctx
  })
}
