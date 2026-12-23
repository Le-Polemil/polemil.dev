import { type RefObject, useEffect, useRef } from "react"

interface IOptions {
  /** What a swipe down closes. */
  element: RefObject<HTMLElement>
  /** What a swipe to the side turns. Its own scroll still works. */
  view: RefObject<HTMLElement>
  onTurn: (step: 1 | -1) => void
  onClose: (offset: number) => void
}

const TURN_PX = 60
const CLOSE_PX = 90

/** The sheet follows the finger, then turns, closes or goes back into place. */
export default function useSwipe({ element, view, ...callbacks }: IOptions) {
  const latest = useRef(callbacks)
  useEffect(() => {
    latest.current = callbacks
  })

  useEffect(() => {
    const target = element.current!
    const content = view.current!
    let start: { x: number; y: number; isTop: boolean } | undefined
    let axis: "x" | "y" | "none" | undefined
    let offset = 0

    function onStart({ touches }: TouchEvent) {
      const { clientX: x, clientY: y } = touches[0]
      start =
        touches.length === 1
          ? { x, y, isTop: content.scrollTop <= 0 }
          : undefined
      axis = undefined
      offset = 0
    }

    function onMove(event: TouchEvent) {
      if (!start) return
      const x = event.touches[0].clientX - start.x
      const y = event.touches[0].clientY - start.y
      if (!axis && Math.hypot(x, y) > 8) {
        axis =
          Math.abs(x) > Math.abs(y) ? "x" : start.isTop && y > 0 ? "y" : "none"
      }
      if (axis !== "x" && axis !== "y") return

      event.preventDefault() // no scroll meanwhile
      offset = axis === "x" ? x : Math.max(y, 0)
      if (axis === "x") content.style.translate = `${offset}px 0`
      else target.style.translate = `0 ${offset}px`
    }

    function onEnd() {
      if (!start) return
      start = undefined
      content.style.translate = ""
      target.style.translate = ""
      if (axis === "x" && Math.abs(offset) > TURN_PX) {
        latest.current.onTurn(offset < 0 ? 1 : -1)
      }
      if (axis === "y" && offset > CLOSE_PX) latest.current.onClose(offset)
    }

    // Not React props, whose touchmove cannot prevent the scroll.
    target.addEventListener("touchstart", onStart, { passive: true })
    target.addEventListener("touchmove", onMove, { passive: false })
    target.addEventListener("touchend", onEnd)
    target.addEventListener("touchcancel", onEnd)
    return () => {
      target.removeEventListener("touchstart", onStart)
      target.removeEventListener("touchmove", onMove)
      target.removeEventListener("touchend", onEnd)
      target.removeEventListener("touchcancel", onEnd)
    }
  }, [element, view])
}
