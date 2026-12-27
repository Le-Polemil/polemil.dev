import { usePresence, useReducedMotion } from "framer-motion"
import { type MouseEvent, useEffect, useState } from "react"

import { loadPicture } from "./eggs"
import Smoke, { COVERED, SMOKE } from "./Smoke"

/**
 * A click catches the dog: it stops where it is, and leaves in a cloud of
 * smoke. The smoke goes beside the button, in the same parent.
 */
export default function useCatch(size: number, onCatch: () => void) {
  const isStill = useReducedMotion()
  const [place, setPlace] = useState<{ x: number; y: number }>()

  // The smoke must be ready before the click.
  useEffect(() => void loadPicture("smoke"), [])

  // The dog is gone long before its smoke, which must stay on the page.
  const [isPresent, remove] = usePresence()
  const smokeTime = place && !isStill ? SMOKE : 0
  useEffect(() => {
    if (isPresent) return
    const timer = setTimeout(remove, smokeTime)
    return () => clearTimeout(timer)
  }, [isPresent, remove, smokeTime])

  const [isHidden, setIsHidden] = useState(false)
  useEffect(() => {
    if (!smokeTime) return
    const timer = setTimeout(() => setIsHidden(true), COVERED)
    return () => clearTimeout(timer)
  }, [smokeTime])

  return {
    isCaught: !!place,
    onClick: ({ currentTarget }: MouseEvent<HTMLElement>) => {
      if (place) return
      const { m41, m42 } = new DOMMatrix(
        getComputedStyle(currentTarget).transform
      )
      setPlace({ x: m41, y: m42 })
      onCatch()
    },
    /** Behind the smoke, the dog is already gone. */
    visibility: isHidden ? ("hidden" as const) : undefined,
    exit:
      place && !isStill
        ? { ...place, transition: { duration: 0 } }
        : { opacity: 0, transition: { duration: 0.25 } },
    smoke: place && !isStill && (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${place.x}px, ${place.y}px)`,
        }}
      >
        <Smoke size={size} />
      </div>
    ),
  }
}
