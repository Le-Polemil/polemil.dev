import { type CSSProperties, useEffect, useRef, useState } from "react"

import { ARROW_PATH, popArrow } from "@/lib/popArrow"
import { noise, tone } from "@/lib/sound"
import css from "./contact.module.scss"
import { useContactForm } from "./useContact"

/** The device is drawn first. */
const DELAY_MS = 900

/** Right of this, on the mockup, his bubble would leave the page. */
const MAX_X = 1186
/** Left of this, he is beside the picker, at the bottom: it goes on his right. */
const MIN_X = 110

/**
 * Polémil, the cursor of the home page. He only helps with what the form
 * already tells, so he is hidden from screen readers.
 */
export default function Polemil() {
  const { line, say, cursor } = useContactForm()
  const { x, y } = cursor.place
  const arrow = useRef<SVGSVGElement>(null)
  const [state, setState] = useState<"away" | "popping" | "here">("away")

  useEffect(() => {
    const timer = setTimeout(async () => {
      setState("popping")
      await popArrow(arrow.current!, {
        onBreath: () => noise(0.13, 700, 0.06),
        onBurst: () => {
          noise(0.07, 1800, 0.5)
          tone(520, 90, 0.09, 0.2, "triangle")
        },
      })
      setState("here")
      say("welcome")
    }, DELAY_MS)
    return () => clearTimeout(timer)
  }, [say])

  return (
    <div
      aria-hidden
      className={css.polemil}
      data-state={state}
      data-side={x > MAX_X ? "left" : x < MIN_X ? "right" : undefined}
      data-above={y > 600 || undefined}
      style={
        {
          "--x": x,
          "--y": y,
          "--turn": `${cursor.turn}deg`,
        } as CSSProperties
      }
    >
      <svg ref={arrow} viewBox="0 0 24 24" data-eye="free">
        <path d={ARROW_PATH} />
      </svg>
      <span>Polémil</span>
      <p data-on={!!line && state === "here"}>{line}</p>
    </div>
  )
}
