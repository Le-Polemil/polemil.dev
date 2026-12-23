const MAX_BEND = 26 // px
const DECAY = 3.2 // per second
const PULSE = 62 // radians per second

/** Makes the path of `svg` a string that vibrates when the pointer crosses it. */
export function pluckable(svg: SVGSVGElement): () => void {
  const path = svg.querySelector("path")!
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  let frame = 0
  let last: { x: number; y: number } | undefined

  const draw = (x = 0, bend = 0) => {
    const { width, height } = svg.getBoundingClientRect()
    const y = height / 2
    // The control point goes twice as far as the curve.
    path.setAttribute(
      "d",
      `M0 ${y}Q${x} ${y + 2 * bend} ${width} ${y}`
    )
  }

  const pluck = (x: number, bend: number) => {
    if (reduced.matches) return
    cancelAnimationFrame(frame)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.max(0, now - start) / 1000
      const force = bend * Math.exp(-DECAY * t)
      if (Math.abs(force) < 0.3) return draw()
      draw(x, force * Math.cos(PULSE * t))
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }

  const onMove = ({ clientX, clientY }: PointerEvent) => {
    const { top, height, left } = svg.getBoundingClientRect()
    const y = clientY - top - height / 2
    if (last && last.y * y < 0) {
      const speed = Math.min(MAX_BEND, 8 + Math.abs(y - last.y))
      pluck(clientX - left, Math.sign(y) * speed)
    }
    last = { x: clientX, y }
  }
  // A finger does not cross the line, it taps it.
  const onDown = ({ clientX }: PointerEvent) =>
    pluck(clientX - svg.getBoundingClientRect().left, MAX_BEND)

  const resize = new ResizeObserver(() => draw())
  resize.observe(svg)
  window.addEventListener("pointermove", onMove)
  svg.addEventListener("pointerdown", onDown)

  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    window.removeEventListener("pointermove", onMove)
    svg.removeEventListener("pointerdown", onDown)
  }
}
