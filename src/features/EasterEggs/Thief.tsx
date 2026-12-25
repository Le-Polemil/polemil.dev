import { motion as m, useIsPresent, useReducedMotion } from "framer-motion"
import { useEffect, useState } from "react"

import { ARROW_PATH } from "@/lib/popArrow"
import css from "./easterEggs.module.scss"
import { GALLOP_SPEED, getPicture, getSize } from "./eggs"

interface IThiefProps {
  /** Where the photo was, in the window. */
  from: DOMRect
  label: string
  onCatch: () => void
  onEscape: () => void
}

/** Seconds: his leap down to the bottom of the window, then his time outside. */
const LEAP = 0.7
const OUTSIDE = 0.5
/** Without motion, he sits there this long. */
const STAY = 8

/**
 * Flóki out of the photo of the home page, with the cursor in his mouth. He
 * leaves by the farther side, then comes back and crosses the whole window.
 */
export default function Thief({ from, label, onCatch, onEscape }: IThiefProps) {
  const isStill = useReducedMotion()
  const isPresent = useIsPresent()
  const [{ size, width, height }] = useState(() => ({
    size: getSize(),
    width: window.innerWidth,
    height: window.innerHeight,
  }))
  const [isBack, setIsBack] = useState(false)

  const middle = from.left + from.width / 2
  const goesLeft = middle > width / 2
  const looksLeft = goesLeft !== isBack
  const [left, right] = [-size, width]

  const start = Math.max(0, Math.min(width - size, middle - size / 2))
  const top = Math.max(0, Math.min(height, from.bottom) - size)
  const floor = height - size

  const speed = size * GALLOP_SPEED
  const away = (goesLeft ? start - left : right - start) / speed
  const across = (right - left) / speed

  useEffect(() => {
    if (!isPresent) return
    const seconds = isStill
      ? [STAY]
      : [away + OUTSIDE / 2, away + OUTSIDE + across]
    const [turn, end] = isStill ? [undefined, seconds[0]] : seconds
    const timers = [
      turn && setTimeout(() => setIsBack(true), turn * 1000),
      setTimeout(onEscape, end! * 1000),
    ]
    return () => timers.forEach((timer) => timer && clearTimeout(timer))
    // Once: these are the times of the animation below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPresent])

  const total = away + OUTSIDE + across
  const [exit, entry] = goesLeft ? [left, right] : [right, left]

  return (
    <div
      className={css.hidingPlace}
      data-pose="run"
      style={{ left: 0, top: 0, width: size, height: size }}
    >
      <m.button
        type="button"
        aria-label={label}
        className={css.dog}
        onClick={onCatch}
        initial={{ x: start, y: top, scale: 0.6 }}
        animate={
          isStill
            ? { scale: 1 }
            : {
                x: [start, exit, exit, entry],
                y: [top, top - size * 0.25, floor],
                scale: 1,
              }
        }
        exit={{
          scale: [1, 1.15, 0.4],
          opacity: [1, 1, 0],
          transition: { duration: 0.5 },
        }}
        transition={{
          x: {
            duration: total,
            ease: "linear",
            times: [0, away / total, (away + OUTSIDE) / total, 1],
          },
          y: {
            duration: LEAP,
            times: [0, 0.3, 1],
            ease: ["easeOut", "easeIn"],
          },
          scale: { duration: 0.2 },
        }}
      >
        <span
          className={css.thief}
          style={{
            transform: looksLeft && !isStill ? "scaleX(-1)" : undefined,
          }}
        >
          {isStill ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={getPicture("lost")} alt="" draggable={false} />
          ) : (
            <span className={css.gallop} />
          )}
          <span className={css.stolen} data-still={isStill || undefined}>
            <svg viewBox="0 0 24 24">
              <path d={ARROW_PATH} />
            </svg>
            {/* His name can still be read when the dog looks to the left. */}
            <span
              style={{
                transform: looksLeft && !isStill ? "scaleX(-1)" : undefined,
              }}
            >
              Polémil
            </span>
          </span>
        </span>
      </m.button>
    </div>
  )
}
