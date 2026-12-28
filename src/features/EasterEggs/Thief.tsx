import { motion as m, useIsPresent, useReducedMotion } from "framer-motion"
import { type CSSProperties, useEffect, useState } from "react"

import { ARROW_PATH } from "@/lib/popArrow"
import css from "./easterEggs.module.scss"
import { GALLOP_SPEED, getPicture } from "./eggs"
import { BITE, fall, getLeap, HOP, LEAP } from "./leap"
import useCatch from "./useCatch"

interface IThiefProps {
  /** Where the photo was, in the window. */
  from: DOMRect
  label: string
  onCatch: () => void
  onEscape: () => void
}

/** Without motion, he sits there this long. */
const STAY = 8

/**
 * Flóki out of the photo of the home page, with the cursor in his mouth. He
 * leaves by the farther side.
 */
export default function Thief({ from, label, onCatch, onEscape }: IThiefProps) {
  const isStill = useReducedMotion()
  const isPresent = useIsPresent()
  const [{ size, goesLeft, start, exit, top, floor }] = useState(() =>
    getLeap(from)
  )

  const { onClick, exit: leave, smoke, visibility } = useCatch(size, onCatch)

  const seconds = Math.abs(exit - start) / (size * GALLOP_SPEED)

  useEffect(() => {
    if (!isPresent) return
    const timer = setTimeout(onEscape, (isStill ? STAY : seconds) * 1000)
    return () => clearTimeout(timer)
    // Once: this is the time of the animation below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPresent])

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
        onClick={onClick}
        style={{ visibility }}
        initial={{ x: start, y: top, scale: 0.6 }}
        animate={
          isStill
            ? { scale: 1 }
            : {
                x: exit,
                y: [top, top - size * HOP.height, floor],
                scale: 1,
              }
        }
        exit={leave}
        transition={{
          x: { duration: seconds, ease: "linear" },
          y: {
            duration: LEAP,
            times: [0, HOP.until, 1],
            ease: ["easeOut", fall],
          },
          scale: { duration: 0.2 },
        }}
      >
        <span
          className={css.thief}
          style={{
            transform: goesLeft && !isStill ? "scaleX(-1)" : undefined,
          }}
        >
          {isStill ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={getPicture("lost")} alt="" draggable={false} />
          ) : (
            <span className={css.gallop} />
          )}
          <span
            className={css.stolen}
            data-still={isStill || undefined}
            // Until then, the cursor of the page is still there.
            style={{ "--bite": `${BITE}s` } as CSSProperties}
          >
            <svg viewBox="0 0 24 24">
              <path d={ARROW_PATH} />
            </svg>
            {/* His name can still be read when the dog looks to the left. */}
            <span
              style={{
                transform: goesLeft && !isStill ? "scaleX(-1)" : undefined,
              }}
            >
              Polémil
            </span>
          </span>
        </span>
      </m.button>
      {smoke}
    </div>
  )
}
