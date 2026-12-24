const PIECES = 170
/** In seconds. */
const DURATION = 3.4
const GRAVITY = 1050

const between = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * A burst of confetti over the whole window, from a box of the page. It has its
 * own layer, outside React, so that it keeps falling when the page changes.
 */
export function confetti(
  { left, top, width, height }: DOMRect,
  colors: string[]
) {
  const layer = document.createElement("canvas")
  const pen = layer.getContext("2d")
  if (!pen) return

  const ratio = Math.min(2, window.devicePixelRatio)
  const { innerWidth, innerHeight } = window
  Object.assign(layer.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "100",
    pointerEvents: "none",
  })
  layer.width = innerWidth * ratio
  layer.height = innerHeight * ratio
  layer.setAttribute("aria-hidden", "true")
  document.body.append(layer)

  const pieces = Array.from({ length: PIECES }, (_, index) => {
    const angle = between(-2.75, -0.4)
    const speed = between(420, 1350)
    return {
      x: left + between(0.1, 0.9) * width,
      y: top + height / 2,
      vx: Math.cos(angle) * speed * 0.8,
      vy: Math.sin(angle) * speed,
      size: between(7, 13),
      turn: between(0, 6),
      spin: between(-9, 9),
      flip: between(4, 12),
      isRound: index % 4 === 0,
      color: colors[index % colors.length],
    }
  })

  let start = 0
  let last = 0
  const draw = (now: number) => {
    start ||= last = now
    const age = (now - start) / 1000
    const step = Math.min(0.04, (now - last) / 1000)
    const drag = Math.exp(-1.5 * step)
    last = now
    if (age > DURATION) return layer.remove()

    pen.setTransform(ratio, 0, 0, ratio, 0, 0)
    pen.clearRect(0, 0, innerWidth, innerHeight)
    pen.globalAlpha = Math.min(1, (DURATION - age) / 0.6)

    for (const piece of pieces) {
      piece.vx *= drag
      piece.vy = piece.vy * drag + GRAVITY * step
      piece.x += piece.vx * step
      piece.y += piece.vy * step
      piece.turn += piece.spin * step

      const { x, y, size, turn, flip, isRound, color } = piece
      pen.save()
      pen.translate(x, y)
      pen.rotate(turn)
      pen.scale(1, Math.cos(age * flip))
      pen.fillStyle = color
      pen.beginPath()
      if (isRound) pen.arc(0, 0, size / 2, 0, 2 * Math.PI)
      else pen.rect(-size / 2, -size * 0.3, size, size * 0.6)
      pen.fill()
      pen.restore()
    }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
