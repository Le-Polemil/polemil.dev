import Link from "next/link"
import { type PointerEvent, useEffect, useRef, useState } from "react"

import { useEasterEggs } from "@/features/EasterEggs"
import { cN } from "@/lib"
import { type WithClassNameProps } from "@/types"
import css from "./logo.module.scss"

/** This many visits of the pointer in this time knock the dot off. */
const SHAKES = 4
const SHAKE_MS = 2500
/** Time without the dot, before it comes back. */
const DOTLESS_MS = 6000

/**
 * When the pointer comes, the dot rolls under the word and spreads into a bar.
 * Shaken too much, it falls, and a hidden dog wants it. On a touch screen, a
 * tap on the dot is enough.
 *
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Logo.dc.html
 */
export default function Logo({ className }: WithClassNameProps) {
  const { isFound, reveal } = useEasterEggs()
  const [isOff, setIsOff] = useState(false)
  const visits = useRef<number[]>([])

  useEffect(() => {
    if (!isOff) return
    const timer = setTimeout(() => setIsOff(false), DOTLESS_MS)
    return () => clearTimeout(timer)
  }, [isOff])

  function drop() {
    reveal("ball") // reads the place of the dot, so before it goes
    setIsOff(true)
  }

  function handlePointerEnter(event: PointerEvent) {
    if (event.pointerType !== "mouse" || isOff || isFound("ball")) return
    const { timeStamp } = event
    visits.current = [
      ...visits.current.filter((visit) => timeStamp - visit < SHAKE_MS),
      timeStamp,
    ]
    if (visits.current.length < SHAKES) return
    visits.current = []
    drop()
  }

  return (
    <Link
      href="/"
      className={cN(css.logo, className)}
      data-off={isOff || undefined}
      onPointerEnter={handlePointerEnter}
    >
      <span className={css.word}>
        Polémil
        <span
          data-egg="ball"
          className={css.seat}
          onClick={(event) => {
            const isTouch = window.matchMedia("(hover: none)").matches
            if (!isTouch || isOff || isFound("ball")) return
            event.preventDefault() // the link goes to the home page
            drop()
          }}
        >
          <span className={css.dot} />
        </span>
      </span>
    </Link>
  )
}
