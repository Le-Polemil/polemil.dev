import { GALLOP_SPEED, getSize } from "./eggs"

/** Seconds: his leap down to the bottom of the window. */
export const LEAP = 0.7
/** How far up he goes first, in widths of the dog, and until when. */
export const HOP = { height: 0.25, until: 0.3 }
/** Then he falls, from 0 to 1 of the way. */
export const fall = (part: number) => part * part
/** Seconds after he starts: his mouth closes on the cursor, beside the photo. */
export const BITE = 0.3

/** His mouth at that moment, in widths of the dog: see `mouth` in the styles. */
const MOUTH = { x: 0.892, y: 0.694 }
/** Half of the arrow of the cursor, in pixels: he takes it by the middle. */
const ARROW = 12

/** The way of Flóki out of the photo, which was at `from` in the window. */
export function getLeap(from: DOMRect) {
  const size = getSize()
  const { innerWidth: width, innerHeight: height } = window

  const middle = from.left + from.width / 2
  // By the farther side.
  const goesLeft = middle > width / 2
  const start = Math.max(0, Math.min(width - size, middle - size / 2))
  const top = Math.max(0, Math.min(height, from.bottom) - size)

  const floor = height - size
  const run = GALLOP_SPEED * BITE
  const peak = top - size * HOP.height
  const fallen = fall((BITE / LEAP - HOP.until) / (1 - HOP.until))
  return {
    size,
    goesLeft,
    start,
    exit: goesLeft ? -size : width,
    top,
    floor,
    /** Where the cursor is when he takes it. */
    bite: {
      x: start + size * (goesLeft ? 1 - MOUTH.x - run : MOUTH.x + run) - ARROW,
      y: peak + (floor - peak) * fallen + size * MOUTH.y - ARROW,
    },
  }
}
