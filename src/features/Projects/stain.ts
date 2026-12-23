/**
 * The ink stain behind the name of the project in the showcase. It starts as a
 * drop under the pointer, stretches unevenly and comes to rest as a rectangle.
 */

export interface Point {
  x: number
  y: number
}

const SPREAD_MS = 420
const REMOVE_MS = 200
const FRAMES = 18

const clamp = (value: number) => Math.min(Math.max(value, 0), 1)
const easeOut = (value: number) => 1 - (1 - clamp(value)) ** 3

/** Smooth closed curve through the points. `tension` 0 gives straight lines. */
function toPath(points: Point[], tension: number) {
  const at = (index: number) => points[(index + points.length) % points.length]
  const format = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`
  const curves = points.map((point, i) => {
    const [before, next, after] = [at(i - 1), at(i + 1), at(i + 2)]
    return `C${format({
      x: point.x + (next.x - before.x) * tension,
      y: point.y + (next.y - before.y) * tension,
    })} ${format({
      x: next.x - (after.x - point.x) * tension,
      y: next.y - (after.y - point.y) * tension,
    })} ${format(next)}`
  })
  return `path("M${format(points[0])}${curves.join("")}Z")`
}

/** Clip paths of `stain`, which overflows its link by a margin on every side. */
function getFrames(stain: HTMLElement, from?: Point) {
  const link = stain.parentElement!
  const { offsetWidth: width, offsetHeight: height } = link
  const margin = (stain.offsetWidth - width) / 2
  const box = link.getBoundingClientRect()
  const origin = {
    x: from ? Math.min(Math.max(from.x - box.left, 0), width) : 0,
    y: from ? Math.min(Math.max(from.y - box.top, 0), height) : height / 2,
  }

  // A few points on each side, pushed in or out: a new shape every time.
  const columns = Math.max(2, Math.round(width / (height * 1.1)))
  const bump = () => (Math.random() * 0.19 - 0.11) * height
  const side = (y: number, sign: number) =>
    Array.from({ length: columns + 1 }, (_, i) => {
      const isEnd = i === 0 || i === columns
      const x =
        (width * (i + (isEnd ? 0 : Math.random() * 0.5 - 0.25))) / columns
      return { rest: { x, y }, free: { x, y: y + sign * bump() } }
    })
  const points = [...side(0, -1), ...side(height, 1).reverse()]
  // [delay, duration] of each corner, in seconds.
  const pace = Array.from({ length: 4 }, () => [
    Math.random() * 0.07,
    0.2 + Math.random() * 0.15,
  ])

  return Array.from({ length: FRAMES + 1 }, (_, frame) => {
    const time = (frame / FRAMES) * (SPREAD_MS / 1000)
    const settled = clamp((frame / FRAMES - 0.5) * 2)
    const freedom = 1 - settled * settled * (3 - 2 * settled)
    const shape = points.map(({ rest, free }) => {
      const x = rest.x + (free.x - rest.x) * freedom
      const y = rest.y + (free.y - rest.y) * freedom
      const corner = (x < origin.x ? 0 : 1) + (rest.y ? 2 : 0)
      const [delay, duration] = pace[corner]
      const stretch = easeOut((time - delay) / duration)
      const thickness = easeOut(time / 0.16)
      const drop =
        Math.min(height * 0.45, Math.abs(x - origin.x)) *
        Math.sign(x - origin.x)
      return {
        x:
          margin +
          origin.x +
          drop * thickness * (1 - stretch) +
          (x - origin.x) * stretch,
        y: margin + origin.y + (y - origin.y) * thickness,
      }
    })
    return { clipPath: toPath(shape, freedom / 6), visibility: "visible" }
  })
}

function play(stain: HTMLElement | null, frames: Keyframe[], duration: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  stain?.getAnimations().forEach((animation) => animation.cancel())
  stain?.animate(frames, duration)
}

export const spreadStain = (stain: HTMLElement | null, from?: Point) =>
  stain?.offsetWidth && play(stain, getFrames(stain, from), SPREAD_MS)

export const removeStain = (stain: HTMLElement | null) =>
  stain?.offsetWidth && play(stain, getFrames(stain).reverse(), REMOVE_MS)
