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
