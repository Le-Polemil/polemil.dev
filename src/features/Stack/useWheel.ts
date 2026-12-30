import { type RefObject, useEffect, useRef, useState } from "react"

/** Angle between two names, in degrees. */
const STEP = 11
/** Extra room on both sides of the large name. */
const SPREAD = { wide: 13, narrow: 22 }
/** Size of the other names, compared with the large one. */
const SMALL = 0.25
/** Distance, in pixels, for one notch. */
const DRAG_PER_NOTCH = 70
const SCROLL_PER_NOTCH = 45
/** Notches crossed by the entrance animation. */
const SPIN = 8

const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

const isWide = () => window.matchMedia("(min-width: 1024px)").matches

/**
 * Places the names around the disc and turns them with the mouse wheel, a drag,
 * the up and down keys, `turnTo` or `turnBy`. The names move without rendering React,
 * which only knows the notch facing right.
 */
export default function useWheel(
  main: RefObject<HTMLElement>,
  count: number,
  start: number
) {
  const [current, setCurrent] = useState(start)
  const turn = useRef({ to: (_: number) => {}, by: (_: number) => {} })

  useEffect(() => {
    const root = main.current!
    const disc = root.querySelector<HTMLElement>("[data-disc]")!
    const proof = root.querySelector<HTMLElement>("[data-proof]")!
    const names = Array.from(root.querySelectorAll<HTMLElement>("[data-name]"))

    let sizes: Array<{ width: number; height: number }> = []
    let layout = { radius: 0, gap: 0, room: 0, centre: 0, spread: 0 }
    let position = prefersStill() ? start : Math.min(start + SPIN, count - 1)
    let target = start
    let frame = 0
    let lastTime = 0

    /** Scale of the name facing right: long names must fit the screen. */
    const getScale = (index: number) =>
      Math.min(1, layout.room / sizes[index].width)

    function draw() {
      const { radius, gap, centre, spread } = layout

      names.forEach((name, index) => {
        const distance = index - position
        const far = Math.min(1, Math.abs(distance))
        const near = 1 - far
        const angle = distance * STEP + Math.sign(distance) * far * spread
        const scale =
          SMALL + (getScale(index) - SMALL) * near * near * (3 - 2 * near)
        // Hidden before it gets cut by the header.
        const tip =
          centre +
          Math.sin((angle * Math.PI) / 180) *
            (radius + gap + sizes[index].width * scale)

        name.style.transform = `translateY(-50%) rotate(${angle}deg) translateX(${radius + gap}px) scale(${scale})`
        name.style.setProperty("--scale", `${scale}`)
        name.toggleAttribute("data-off", Math.abs(angle) > 88 || tip < 8)
      })

      const index = Math.round(position)
      setCurrent(index)
      proof.style.marginTop = `${(sizes[index].height * getScale(index)) / 2}px`
      proof.style.opacity = `${Math.max(0, 1 - Math.abs(position - index) * 5)}`
    }

    function measure() {
      const radius = disc.offsetWidth / 2
      const { paddingRight, columnGap } = getComputedStyle(root)
      const gap = parseFloat(columnGap)

      layout = {
        radius,
        gap,
        room:
          root.clientWidth -
          disc.offsetLeft -
          radius -
          gap -
          parseFloat(paddingRight),
        centre: disc.offsetTop,
        spread: isWide() ? SPREAD.wide : SPREAD.narrow,
      }
      sizes = names.map((name) => ({
        width: name.offsetWidth,
        height: name.offsetHeight,
      }))
      draw()
    }

    function step(time: number) {
      // Same speed on every screen, whatever its refresh rate.
      const elapsed = Math.min(50, time - (lastTime || time - 16))
      lastTime = time
      position += (target - position) * (1 - Math.exp(-elapsed / 110))
      if (Math.abs(target - position) < 0.002) position = target
      draw()
      frame = position === target ? 0 : requestAnimationFrame(step)
      if (!frame) lastTime = 0
    }

    function moveTo(next: number) {
      target = Math.max(0, Math.min(count - 1, next))
      if (prefersStill()) {
        position = target
        draw()
      } else if (!frame) frame = requestAnimationFrame(step)
    }
    const moveBy = (notches: number) => moveTo(Math.round(target) + notches)
    turn.current = { to: moveTo, by: moveBy }

    /** On mobile, the page scrolls to read the counts, under the wheel. */
    const isOnCounts = (event: Event) =>
      !isWide() && !!(event.target as Element).closest("[data-counts]")

    let scrolled = 0
    let lastScroll = 0
    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || isOnCounts(event)) return // zoom
      event.preventDefault()
      if (event.timeStamp - lastScroll > 250) scrolled = 0
      lastScroll = event.timeStamp
      // Firefox may count in lines.
      scrolled += event.deltaY * (event.deltaMode ? 20 : 1)
      if (Math.abs(scrolled) < SCROLL_PER_NOTCH) return
      moveBy(Math.sign(scrolled))
      scrolled = 0
    }

    let drag: { y: number; from: number; isMoving: boolean } | null = null
    function onPointerDown(event: PointerEvent) {
      if (event.button || isOnCounts(event)) return
      const isOnTicks = (event.target as Element).closest("[data-ticks]")
      if (isOnTicks && event.pointerType !== "touch") return // see Ticks
      drag = { y: event.clientY, from: position, isMoving: false }
    }
    function onPointerMove(event: PointerEvent) {
      if (!drag) return
      const distance = event.clientY - drag.y
      if (!drag.isMoving && Math.abs(distance) > 6) {
        drag.isMoving = true
        // From now on, releasing is no longer a click on a name.
        root.setPointerCapture(event.pointerId)
      }
      if (drag.isMoving) moveTo(drag.from - distance / DRAG_PER_NOTCH)
    }
    function onPointerEnd() {
      if (drag?.isMoving) moveBy(0)
      drag = null
    }

    function onKeyDown(event: KeyboardEvent) {
      const notches = { ArrowUp: -1, ArrowDown: 1 }[event.key]
      if (!notches || document.querySelector("dialog[open]")) return
      event.preventDefault()
      moveBy(notches)
    }

    root.addEventListener("wheel", onWheel, { passive: false })
    root.addEventListener("pointerdown", onPointerDown)
    root.addEventListener("pointermove", onPointerMove)
    root.addEventListener("pointerup", onPointerEnd)
    root.addEventListener("pointercancel", onPointerEnd)
    window.addEventListener("keydown", onKeyDown)

    // Also runs once at the start. The names change width with the font.
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    observer.observe(names[start])

    measure()
    // Lets the background cover the previous page first.
    const entrance = setTimeout(() => moveTo(start), 300)

    return () => {
      clearTimeout(entrance)
      cancelAnimationFrame(frame)
      observer.disconnect()
      root.removeEventListener("wheel", onWheel)
      root.removeEventListener("pointerdown", onPointerDown)
      root.removeEventListener("pointermove", onPointerMove)
      root.removeEventListener("pointerup", onPointerEnd)
      root.removeEventListener("pointercancel", onPointerEnd)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [main, count, start])

  return {
    current,
    turnTo: (index: number) => turn.current.to(index),
    turnBy: (notches: number) => turn.current.by(notches),
  }
}
