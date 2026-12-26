import { useEffect, useRef } from "react"

import css from "./easterEggs.module.scss"

/** Seconds: the smoke lasts this long, and hides the dog from there on. */
export const SMOKE = 1.4
export const COVERED = 0.36

/** The canvas is larger than the dog: the cloud needs room around it. */
const WIDTH = 2.3
const HEIGHT = 1.9
/** Room below the ground. */
const BELOW = 0.3

/** The colours of the dogs: cream edge, dark line, light and shaded fur. */
const EDGE = "#fdf1da"
const LINE = "#43210f"
const LIGHT = "#fffaf0"
const SHADE = "#e6d3b8"
const FLASH = "#fcd34d"

/** Seconds: the smoke bombs hit the ground. */
const BOOM = 0.13

/**
 * Where each puff goes, from the feet of the dog, and its radius: the dog is
 * as wide and as high as 1. Then when it leaves the ground, and when it fades.
 */
const PUFFS = [
  [-0.28, 0.72, 0.2, 0.05, 0.62],
  [0.3, 0.74, 0.18, 0.06, 0.78],
  [0.02, 0.88, 0.2, 0.08, 0.7],
  [-0.47, 0.46, 0.2, 0.04, 0.56],
  [0.49, 0.5, 0.21, 0.04, 0.66],
  [0.02, 0.56, 0.27, 0.03, 0.8],
  [-0.6, 0.2, 0.18, 0.01, 0.5],
  [0.62, 0.23, 0.17, 0.01, 0.58],
  [-0.3, 0.24, 0.25, 0, 0.72],
  [0.31, 0.24, 0.24, 0, 0.64],
  [0, 0.17, 0.25, 0, 0.76],
  [-0.78, 0.07, 0.11, 0.02, 0.44],
  [0.8, 0.09, 0.13, 0.02, 0.48],
  [-0.48, 0.05, 0.14, 0, 0.6],
  [0.5, 0.05, 0.14, 0, 0.54],
]
/** Around a puff, in radiuses: the main one, and two smaller beside it. */
const LOBES = [
  [0, 0, 1],
  [0.85, 0.3, 0.62],
  [-0.8, 0.35, 0.58],
]
/** Three bombs, by their distance to the middle of the dog. */
const BOMBS = [-0.3, 0.04, 0.32]

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const easeOut = (n: number) => 1 - (1 - n) ** 3
/** Swells a little too much, then settles. */
const swell = (n: number) => 1 + 2.7 * (n - 1) ** 3 + 1.7 * (n - 1) ** 2

/** The smoke at one moment. The origin is at the feet, and y goes down. */
function draw(context: CanvasRenderingContext2D, size: number, time: number) {
  const line = size * 0.02
  const edge = size * 0.03

  const disc = (x: number, y: number, radius: number) => {
    if (radius <= 0) return
    context.beginPath()
    context.arc(x * size, y * size, radius, 0, 2 * Math.PI)
    context.fill()
  }

  if (time < BOOM) {
    const fall = (time / BOOM) ** 2
    BOMBS.forEach((x) => {
      const y = -0.05 - 0.75 * (1 - fall)
      context.fillStyle = EDGE
      disc(x, y, size * 0.05 + edge)
      context.fillStyle = LINE
      disc(x, y, size * 0.05)
      context.fillStyle = SHADE
      disc(x - 0.015, y - 0.018, size * 0.012)
    })
    return
  }

  // Bright stars, for an instant, before the smoke covers them.
  const flash = clamp((time - BOOM) / 0.12)
  if (flash < 1) {
    context.lineJoin = "round"
    BOMBS.forEach((x, index) => {
      const radius = size * (0.16 + 0.16 * easeOut(flash))
      context.beginPath()
      for (let i = 0; i < 16; i++) {
        const angle = (i * Math.PI) / 8 + index
        const reach = i % 2 ? radius * 0.5 : radius
        context.lineTo(
          x * size + Math.cos(angle) * reach,
          -0.06 * size + Math.sin(angle) * reach
        )
      }
      context.closePath()
      context.strokeStyle = LINE
      context.lineWidth = line * 2
      context.stroke()
      context.fillStyle = FLASH
      context.fill()
    })
  }

  const puffs = PUFFS.map(([x, y, radius, start, end]) => {
    const age = clamp((time - BOOM - start) / 0.24)
    const fade = clamp((time - end) / (SMOKE - 0.8))
    const spread = easeOut(age) * (1 + 0.22 * easeOut(fade))
    const reach = radius * swell(age) * (1 - fade ** 1.6)
    // On its own, a puff is a small cloud, not a bubble.
    const lobe = clamp(fade * 4)
    return LOBES.map(([dx, dy, part], index) => ({
      x: x * spread + dx * reach * lobe,
      y: -y * easeOut(age) - 0.3 * fade ** 1.5 + dy * reach * lobe,
      radius: size * reach * (index ? part * lobe : part),
      isMain: !index,
    }))
  })
    .flat()
    .filter(({ radius }) => radius > size * 0.012)

  // Layer after layer, the puffs melt into one cloud with a single outline.
  // The lines get thinner with the puffs, or the last ones look like bubbles.
  const thin = (radius: number) => Math.min(1, radius / (size * 0.13))
  const layers: Array<[string, (radius: number) => number, number]> = [
    [EDGE, (radius) => radius + (line + edge) * thin(radius), 0],
    [LINE, (radius) => radius + line * thin(radius), 0],
    [SHADE, (radius) => radius, 0],
    [LIGHT, (radius) => radius * 0.88, -0.12],
  ]
  layers.forEach(([colour, getRadius, shift]) => {
    context.fillStyle = colour
    puffs.forEach(({ x, y, radius }) => {
      const move = (shift * radius) / size
      disc(x + move, y + move, getRadius(radius))
    })
  })

  // A few curls inside, like in the drawings.
  context.strokeStyle = LINE
  context.lineCap = "round"
  puffs.forEach(({ x, y, radius, isMain }, index) => {
    if (!isMain || index % 2 || radius < size * 0.09) return
    context.lineWidth = line * 0.8
    context.beginPath()
    context.arc(x * size, y * size, radius * 0.72, 0.1, 1.35)
    context.stroke()
  })
}

/** Smoke bombs go off at the feet of the dog, and the cloud takes it away. */
export default function Smoke({ size }: { size: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const width = size * WIDTH
  const height = size * HEIGHT

  useEffect(() => {
    const context = canvas.current?.getContext("2d")
    if (!context) return
    const ratio = Math.min(2, window.devicePixelRatio)
    context.canvas.width = width * ratio
    context.canvas.height = height * ratio

    const start = performance.now()
    let frame = 0
    const next = () => {
      const time = (performance.now() - start) / 1000
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      if (time >= SMOKE) return
      context.translate(width / 2, height - size * BELOW)
      draw(context, size, time)
      frame = requestAnimationFrame(next)
    }
    next()
    return () => cancelAnimationFrame(frame)
  }, [size, width, height])

  return (
    <canvas
      ref={canvas}
      className={css.smoke}
      style={{
        width,
        height,
        left: (size - width) / 2,
        top: size * (1 + BELOW) - height,
      }}
      aria-hidden
    />
  )
}
