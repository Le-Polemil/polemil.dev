import { type CSSProperties, useEffect, useRef, useState } from "react"

import { ARROW_PATH } from "@/lib/popArrow"
import css from "./lostAndFound.module.scss"

/** The arrow points to the upper left when it is not turned. */
const TIP = 132
/** Smaller moves are not worth a turn, in degrees. */
const STEP = 4

export const ArrowDrawing = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d={ARROW_PATH} />
  </svg>
)

/** Polémil, brought in as a lost arrow: he turns to what the visitor looks at. */
export default function Arrow() {
  const him = useRef<HTMLDivElement>(null)
  const [turn, setTurn] = useState<number>()

  useEffect(() => {
    function turnTo(x: number, y: number) {
      const box = him.current!.getBoundingClientRect()
      const angle = Math.atan2(
        y - box.top - box.height / 2,
        x - box.left - box.width / 2
      )
      const next = (angle * 180) / Math.PI + TIP
      setTurn((last = next) => {
        // The shortest way round, so that he never spins.
        const near = next + 360 * Math.round((last - next) / 360)
        return Math.abs(near - last) > STEP ? near : last
      })
    }

    const handlePointer = ({ pointerType, clientX, clientY }: PointerEvent) => {
      if (pointerType === "mouse") turnTo(clientX, clientY)
    }
    const handleFocus = ({ target }: FocusEvent) => {
      if (!(target instanceof Element)) return
      const { left, top, width, height } = target.getBoundingClientRect()
      turnTo(left + width / 2, top + height / 2)
    }

    window.addEventListener("pointermove", handlePointer)
    window.addEventListener("focusin", handleFocus)
    return () => {
      window.removeEventListener("pointermove", handlePointer)
      window.removeEventListener("focusin", handleFocus)
    }
  }, [])

  return (
    <div
      ref={him}
      className={css.arrow}
      style={
        turn === undefined ? undefined : ({ "--turn": turn } as CSSProperties)
      }
      aria-hidden
    >
      <ArrowDrawing />
    </div>
  )
}
