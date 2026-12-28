import { el } from "./dom"

/*
 * Breaks a photo like a pane of glass. The cracks are one drawing, white on
 * black, laid over any photo: they run from the point of impact, then the photo
 * falls in pieces, cut along the lines.
 */

const CRACKS = "/images/cracks.webp"
/** In the drawing, from its top left corner. */
const IMPACT = { x: 2 / 3, y: 2 / 3 }
/** The drawing is read at this width. */
const WIDTH = 300
/** Lighter than this, it is a crack. */
const LIGHT = 90
/** Smaller pieces, in pixels of the drawing, are only dust. */
const DUST = 14

interface Piece {
  image: HTMLCanvasElement
  /** From the centre of the photo to the centre of the piece. */
  x: number
  y: number
  /** From the impact. */
  dx: number
  dy: number
}

export interface Pane {
  /** The cracks have gone this far, from 0 to 1. */
  crack: (part: number) => void
  /** The pieces fly from where the photo is now, which can then be removed. */
  burst: () => void
  remove: () => void
}

type Canvas = [HTMLCanvasElement, CanvasRenderingContext2D]

function createCanvas(width: number, height: number): Canvas {
  const canvas = el("canvas", { width, height })
  return [canvas, canvas.getContext("2d", { willReadFrequently: true })!]
}

/** Draws an image as `object-fit: cover` does. */
function cover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  bottom = false
) {
  const { width, height } = ctx.canvas
  const { naturalWidth, naturalHeight } = image
  const scale = Math.max(width / naturalWidth, height / naturalHeight)
  const [w, h] = [naturalWidth * scale, naturalHeight * scale]
  ctx.drawImage(image, (width - w) / 2, (height - h) * (bottom ? 1 : 0.5), w, h)
}

/** Goes from the `seeds` to their neighbours, and to theirs, in order. */
function spread(
  seeds: number[],
  width: number,
  visit: (to: number, from: number) => boolean
) {
  const queue = [...seeds]
  for (let i = 0; i < queue.length; i++) {
    const from = queue[i]
    const x = from % width
    for (const [dx, step] of [
      [-1, -1],
      [1, 1],
      [0, -width],
      [0, width],
    ]) {
      if (x + dx < 0 || x + dx >= width) continue
      if (visit(from + step, from)) queue.push(from + step)
    }
  }
}

/** `host` is the block that holds the photo. */
export default async function createPane(
  host: HTMLElement,
  photo: HTMLImageElement
): Promise<Pane> {
  const drawing = new Image()
  drawing.src = CRACKS
  await Promise.all([drawing.decode(), photo.decode()])

  const { offsetWidth: w, offsetHeight: h } = photo
  const W = WIDTH
  const H = Math.round((W * h) / w)
  const size = W * H

  const [, reading] = createCanvas(W, H)
  cover(reading, drawing)
  const pixels = reading.getImageData(0, 0, W, H).data
  const isLine = (i: number) => pixels[i * 4] > LIGHT

  // How far each point of a crack is from the impact, along the cracks.
  const impact = { x: IMPACT.x * W, y: IMPACT.y * H }
  const away = (i: number) =>
    Math.hypot((i % W) - impact.x, Math.floor(i / W) - impact.y)
  const lines = Array.from({ length: size }, (_, i) => i).filter(isLine)
  const nearest = lines.reduce((min, i) => Math.min(min, away(i)), Infinity)
  const reach = new Float32Array(size).fill(-1)
  const seeds = lines.filter((i) => away(i) < nearest + 4)
  for (const i of seeds) reach[i] = 0
  spread(seeds, W, (to, from) => {
    if (to < 0 || to >= size || reach[to] >= 0 || !isLine(to)) return false
    reach[to] = reach[from] + 1
    return true
  })
  // A line that touches no other one appears with those around it.
  for (const i of lines) if (reach[i] < 0) reach[i] = away(i) * 1.3
  const end = lines.reduce((max, i) => Math.max(max, reach[i]), 1)

  // The pieces: what the cracks enclose, up to the middle of the lines.
  const owner = new Int16Array(size)
  const areas = [0]
  for (let i = 0; i < size; i++) {
    if (owner[i] || isLine(i)) continue
    const id = areas.length
    let area = 1
    owner[i] = id
    spread([i], W, (to) => {
      if (to < 0 || to >= size || owner[to] || isLine(to)) return false
      owner[to] = id
      area++
      return true
    })
    areas.push(area)
  }
  const inside: number[] = []
  for (let i = 0; i < size; i++) {
    if (areas[owner[i]] < DUST) owner[i] = 0
    if (owner[i]) inside.push(i)
  }
  spread(inside, W, (to, from) => {
    if (to < 0 || to >= size || owner[to]) return false
    owner[to] = owner[from]
    return true
  })

  const ratio = Math.min(2, window.devicePixelRatio || 1)
  const { borderTopLeftRadius } = getComputedStyle(photo)

  /** The cracks up to there: white, with a thin shadow so they show on white. */
  const [ink, inkCtx] = createCanvas(W, H)
  function trace(part: number) {
    const image = inkCtx.createImageData(W, H)
    for (const i of lines) {
      if (reach[i] > part * end) continue
      image.data.set([255, 255, 255, 255], i * 4)
      const under = i + W + 1
      if (under < size && !isLine(under))
        image.data.set([28, 25, 23, 130], under * 4)
    }
    inkCtx.putImageData(image, 0, 0)
  }

  const [glass, glassCtx] = createCanvas(
    Math.round(w * ratio),
    Math.round(h * ratio)
  )
  glass.style.cssText = `position:absolute;left:${photo.offsetLeft}px;top:${photo.offsetTop}px;width:${w}px;height:${h}px;border-radius:${borderTopLeftRadius} ${borderTopLeftRadius} 0 0;pointer-events:none`
  host.append(glass)

  /** Cut beforehand: there is no time for it when they fly. */
  function cut(): Piece[] {
    const [whole, ctx] = createCanvas(glass.width, glass.height)
    ctx.beginPath()
    const r = parseFloat(borderTopLeftRadius) * ratio
    ctx.roundRect(0, 0, whole.width, whole.height, [r, r, 0, 0])
    ctx.clip()
    cover(ctx, photo, true)
    trace(1)
    ctx.globalAlpha = 0.85
    ctx.drawImage(ink, 0, 0, whole.width, whole.height)

    const bounds = areas.map(() => [W, H, 0, 0])
    for (let i = 0; i < size; i++) {
      const b = bounds[owner[i]]
      const [x, y] = [i % W, Math.floor(i / W)]
      b[0] = Math.min(b[0], x)
      b[1] = Math.min(b[1], y)
      b[2] = Math.max(b[2], x + 1)
      b[3] = Math.max(b[3], y + 1)
    }
    return areas.flatMap((area, id) => {
      if (!id || area < DUST) return []
      const [x0, y0, x1, y1] = bounds[id]
      const [bw, bh] = [x1 - x0, y1 - y0]
      const [stencil, stencilCtx] = createCanvas(bw, bh)
      const mask = stencilCtx.createImageData(bw, bh)
      for (let y = 0; y < bh; y++)
        for (let x = 0; x < bw; x++)
          if (owner[(y + y0) * W + x + x0] === id)
            mask.data[(y * bw + x) * 4 + 3] = 255
      stencilCtx.putImageData(mask, 0, 0)

      const s = whole.width / W
      const [image, imageCtx] = createCanvas(
        Math.ceil(bw * s),
        Math.ceil(bh * s)
      )
      imageCtx.drawImage(stencil, 0, 0, bw * s, bh * s)
      imageCtx.globalCompositeOperation = "source-in"
      imageCtx.drawImage(whole, -x0 * s, -y0 * s)
      const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2]
      const toPage = w / W
      return {
        image,
        x: (x - W / 2) * toPage,
        y: (y - H / 2) * toPage,
        dx: (x - impact.x) * toPage,
        dy: (y - impact.y) * toPage,
      }
    })
  }
  const pieces = cut()

  function crack(part: number) {
    trace(part)
    glassCtx.clearRect(0, 0, glass.width, glass.height)
    glassCtx.globalAlpha = 0.95
    glassCtx.drawImage(ink, 0, 0, glass.width, glass.height)
  }

  function burst() {
    const at = photo.getBoundingClientRect()
    const centre = { x: at.left + at.width / 2, y: at.top + at.height / 2 }
    const tilt =
      (parseFloat(getComputedStyle(host).rotate) || 0) * (Math.PI / 180)
    const { innerWidth, innerHeight } = window
    const [sky, ctx] = createCanvas(innerWidth * ratio, innerHeight * ratio)
    sky.style.cssText =
      "position:fixed;inset:0;z-index:59;width:100%;height:100%;pointer-events:none"
    document.body.append(sky)

    const flights = pieces.map((piece) => {
      const far = Math.hypot(piece.dx, piece.dy) || 1
      const push = 170 + 260 * Math.random() + 9000 / (far + 30)
      return {
        ...piece,
        vx: (piece.dx / far) * push,
        vy: (piece.dy / far) * push - 260,
        spin: (Math.random() - 0.5) * 9,
      }
    })
    const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)]
    let start: number | undefined
    requestAnimationFrame(function fly(now) {
      start ??= now
      const t = (now - start) / 1000
      let isSeen = false
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, sky.width, sky.height)
      for (const { image, x, y, vx, vy, spin } of flights) {
        const px = centre.x + x * cos - y * sin + vx * t
        const py = centre.y + x * sin + y * cos + vy * t + 1300 * t * t
        if (py < innerHeight + 100) isSeen = true
        const angle = tilt + spin * t
        const [c, s] = [Math.cos(angle), Math.sin(angle)]
        ctx.setTransform(c, s, -s, c, px * ratio, py * ratio)
        ctx.drawImage(image, -image.width / 2, -image.height / 2)
      }
      if (isSeen && t < 3) requestAnimationFrame(fly)
      else sky.remove()
    })
  }

  return { crack, burst, remove: () => glass.remove() }
}
