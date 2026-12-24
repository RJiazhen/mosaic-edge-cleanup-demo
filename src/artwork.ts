import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants.ts'

/**
 * Draws the procedural leaf artwork onto the given context and returns its pixel buffer.
 * Uses a transparent background so alpha encodes the silhouette (blade tip + thin stem).
 */
export const drawArtwork = (art: CanvasRenderingContext2D): Uint8ClampedArray => {
  const leaf = new Path2D(
    'M164 327 C195 97 445 128 727 36 C638 160 614 348 367 364 Q234 374 164 327Z',
  )
  const gradient = art.createLinearGradient(215, 84, 540, 382)
  gradient.addColorStop(0, '#153f36')
  gradient.addColorStop(0.48, '#248365')
  gradient.addColorStop(1, '#b8d95c')

  art.fillStyle = gradient
  art.fill(leaf)
  art.lineCap = 'round'
  art.strokeStyle = '#367652'
  art.lineWidth = 10
  art.stroke(new Path2D('M55 397 Q115 355 174 322'))

  art.save()
  art.clip(leaf)
  art.strokeStyle = '#e3ef9b'
  art.lineWidth = 5
  art.stroke(new Path2D('M150 334 Q489 228 727 36'))
  art.restore()

  return art.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT).data
}
