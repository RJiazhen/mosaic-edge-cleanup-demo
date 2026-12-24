/**
 * Writes the alpha readout for the given point across all four canvases.
 */
export const updateReadout = (
  readout: HTMLElement,
  contexts: CanvasRenderingContext2D[],
  point: readonly [number, number],
): void => {
  const [x, y] = point
  const values = contexts.map((ctx) => ctx.getImageData(x, y, 1, 1).data[3])
  readout.textContent =
    `坐标 (${x}, ${y})　Alpha（0 到 255）　原图 ${values[0]}　方格 ${values[1]}　只裁边 ${values[2]}　补缺并裁边 ${values[3]}`
}

/**
 * Maps a mouse click on a displayed canvas to bitmap coordinates.
 */
export const pointerToCanvasPoint = (
  event: MouseEvent,
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
): [number, number] => {
  const box = canvas.getBoundingClientRect()
  const x = Math.min(width - 1, Math.floor(((event.clientX - box.left) * width) / box.width))
  const y = Math.min(height - 1, Math.floor(((event.clientY - box.top) * height) / box.height))
  return [x, y]
}
