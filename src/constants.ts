/** Canvas bitmap width shared by all four demo surfaces. */
export const CANVAS_WIDTH = 800

/** Canvas bitmap height shared by all four demo surfaces. */
export const CANVAS_HEIGHT = 440

/** Default tile width in pixels. */
export const DEFAULT_TILE_SIZE = 40

/** Default tile opacity as a percentage (0–100). */
export const DEFAULT_OPACITY = 72

/** Default inspect point [x, y] near the thin stem. */
export const DEFAULT_POINT: readonly [number, number] = [90, 374]

/** Minimum / default zoom scale (1.0× = no zoom, full edge cleanup). */
export const DEFAULT_ZOOM = 1

/** Maximum zoom scale; at this level panels 03/04 show the full un-clipped mosaic. */
export const MAX_ZOOM = 4

/** Zoom slider / wheel step. */
export const ZOOM_STEP = 0.1
