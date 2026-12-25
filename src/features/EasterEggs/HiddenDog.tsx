import { motion as m, useIsPresent, useReducedMotion } from "framer-motion"
import { useEffect, useState } from "react"
import { useIsomorphicLayoutEffect } from "usehooks-ts"

import css from "./easterEggs.module.scss"
import { type Egg, findAnchor, getLoop, getPicture, PAWS } from "./eggs"

interface IHiddenDogProps {
  egg: Egg
  label: string
  onCatch: () => void
  /** The dog has crossed the window, and nobody caught it. */
  onEscape: () => void
}

/** Room kept between a dog and the edges of the window. */
const MARGIN = 8
/** Widths of the dog per second: faster, its paws would slide on the ground. */
const GALLOP_SPEED = 2.4
/** Seconds to cross a small screen: the visitor needs time to click. */
const MIN_CROSSING = 2
/** Width of the ball, with its cream edge, for a dog of 1. */
const BALL = 0.14

/** A dog out of its hiding place, waiting to be clicked. */
export default function HiddenDog({
  egg,
  label,
  onCatch,
  onEscape,
}: IHiddenDogProps) {
  const [box, setBox] = useState<{ left: number; top: number; size: number }>()
  const isRunning = egg.pose === "run"
  const hasPaws = egg.pose === "head"
  const isStill = useReducedMotion()
  // Without motion, it sits beside its ball.
  const crosses = egg.gallops && !isStill
  const isPresent = useIsPresent()

  useIsomorphicLayoutEffect(() => {
    const place = () => {
      const { innerWidth, innerHeight } = window
      const size = Math.min(200, Math.max(120, innerHeight * 0.2))
      const anchor = findAnchor(egg.anchor)?.getBoundingClientRect()
      const centre = anchor ? anchor.left + anchor.width / 2 : innerWidth / 2
      // The line the dog stands on, or hides behind.
      const line = anchor ? anchor.top : innerHeight

      setBox({
        size,
        left: Math.max(
          MARGIN,
          Math.min(innerWidth - size - MARGIN, centre - size / 2)
        ),
        // The paws of a head hang in front of what it hides behind.
        top:
          Math.max(MARGIN, Math.min(innerHeight, line) - size) +
          (hasPaws ? size * PAWS : 0),
      })
    }

    place()
    window.addEventListener("resize", place)
    // Captured: the pages scroll in an element of their own.
    window.addEventListener("scroll", place, { capture: true, passive: true })
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, { capture: true })
    }
  }, [egg.anchor, hasPaws])

  if (!box) return null
  const { size, left, top } = box
  const hidden = isRunning ? { x: -left - size } : { y: size }
  // The ball and the dog go at the same speed: it never catches up with it.
  const distance = window.innerWidth + size
  const speed = Math.min(size * GALLOP_SPEED, distance / MIN_CROSSING)

  return (
    <>
      {egg.key === "ball" && (
        <Ball
          left={crosses ? window.innerWidth : left + size}
          floor={top + size}
          speed={speed}
          size={size * BALL}
        />
      )}
      <m.div
        className={css.hidingPlace}
        data-pose={egg.pose}
        style={{ left, top, width: size, height: size }}
        // Out of its box, the dog can jump of joy.
        exit={{ overflow: "visible", transition: { duration: 0 } }}
      >
        <m.button
          type="button"
          aria-label={label}
          className={css.dog}
          onClick={onCatch}
          initial={hidden}
          animate={{ x: crosses ? window.innerWidth - left : 0, y: 0 }}
          onAnimationComplete={() => crosses && isPresent && onEscape()}
          exit={{
            y: [0, -size * 0.4, -size * 0.3],
            scale: [1, 1.15, 0.4],
            opacity: [1, 1, 0],
            transition: { duration: 0.5 },
          }}
          transition={
            crosses
              ? { duration: distance / speed, delay: 0.3, ease: "linear" }
              : isRunning
                ? { duration: 1.4, delay: 0.3, ease: "easeOut" }
                : { type: "spring", stiffness: 260, damping: 18 }
          }
        >
          {crosses ? (
            <span className={css.gallop} />
          ) : egg.loop ? (
            <Loop src={getLoop(egg.key)} durations={egg.loop} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getPicture(egg.gallops ? "lost" : egg.key)}
              alt=""
              draggable={false}
            />
          )}
        </m.button>
      </m.div>
    </>
  )
}

/** A drawn animation, whose frames do not all last the same time. */
function Loop({ src, durations }: { src: string; durations: number[] }) {
  const [frame, setFrame] = useState(0)
  const isStill = useReducedMotion()
  const last = durations.length - 1

  useEffect(() => {
    if (isStill) return
    const timer = setTimeout(
      () => setFrame(frame === last ? 0 : frame + 1),
      durations[frame]
    )
    return () => clearTimeout(timer)
  }, [frame, isStill, durations, last])

  return (
    <span
      className={css.loop}
      style={{
        backgroundImage: `url(${src})`,
        backgroundSize: `${durations.length * 100}% 100%`,
        backgroundPositionX: `${(frame * 100) / last}%`,
      }}
    />
  )
}

/** The dot of the logo falls, bounces and rolls to `left`. */
function Ball({
  left,
  floor,
  speed,
  size,
}: {
  left: number
  floor: number
  speed: number
  size: number
}) {
  const [start] = useState(() =>
    findAnchor("ball")?.getBoundingClientRect().toJSON()
  )
  if (!start) return null
  const end = floor - size
  const duration = (left - start.left) / speed
  // It rolls without sliding.
  const turns = (left - start.left) / (Math.PI * size)

  return (
    <m.svg
      viewBox="0 0 36 36"
      className={css.ball}
      style={{ width: size, height: size }}
      initial={{ x: start.left, y: start.bottom - size, scale: 0.4 }}
      animate={{
        x: left,
        y: [start.bottom - size, end, end - 120, end, end - 40, end],
        scale: 1,
      }}
      exit={{ opacity: 0 }}
      transition={{
        duration,
        ease: "linear",
        scale: { duration: 0.4 },
        y: {
          duration: 1.1,
          times: [0, 0.4, 0.57, 0.74, 0.87, 1],
          ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"],
        },
      }}
    >
      {/* Drawn like the dogs: cream edge, dark line, flat colours. */}
      <circle cx="18" cy="18" r="18" fill="#fdefd9" />
      <circle cx="18" cy="18" r="14" fill="#d9ec3f" />
      <m.g
        fill="none"
        strokeLinecap="round"
        initial={{ rotate: 0 }}
        animate={{ rotate: turns * 360 }}
        transition={{ duration, ease: "linear" }}
      >
        {/* Its box is centred on the ball, so it turns around it. */}
        <circle cx="18" cy="18" r="14" />
        <path
          d="M10.5 9.2C14.5 14 14.5 22 10.5 26.8M25.5 9.2C21.5 14 21.5 22 25.5 26.8"
          stroke="#4b2216"
          strokeWidth="4.6"
        />
        <path
          d="M10.5 9.2C14.5 14 14.5 22 10.5 26.8M25.5 9.2C21.5 14 21.5 22 25.5 26.8"
          stroke="#fdefd9"
          strokeWidth="2.2"
        />
      </m.g>
      {/* The shade stays below while the ball turns. */}
      <path
        d="M31.6 14.5A14 14 0 0 1 6.6 26.2 15 15 0 0 0 31.6 14.5Z"
        fill="#6f8a12"
        fillOpacity="0.45"
      />
      <circle
        cx="18"
        cy="18"
        r="14"
        fill="none"
        stroke="#4b2216"
        strokeWidth="2.2"
      />
    </m.svg>
  )
}
