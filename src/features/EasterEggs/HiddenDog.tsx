import { motion as m, useIsPresent, useReducedMotion } from "framer-motion"
import { useEffect, useState } from "react"
import { useIsomorphicLayoutEffect } from "usehooks-ts"

import css from "./easterEggs.module.scss"
import {
  type Egg,
  findAnchor,
  GALLOP_SPEED,
  getPicture,
  getSize,
  loadPicture,
  PAWS,
  RAINBOW_FRAMES,
  SEAT,
  type Step,
  WALK_FRAMES,
} from "./eggs"
import { getLength, getRoute } from "./route"
import useCatch from "./useCatch"

interface IHiddenDogProps {
  egg: Egg
  label: string
  onCatch: () => void
  /** The dog has crossed the window, and nobody caught it. */
  onEscape: () => void
}

/** Room kept between a dog and the edges of the window. */
const MARGIN = 8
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
  const { isCaught, onClick, exit, smoke, visibility } = useCatch(
    box?.size ?? 0,
    onCatch
  )
  const [route] = useState(
    () =>
      egg.walk &&
      getRoute(egg.walk, egg.stop ?? [], window.innerWidth / getSize())
  )
  // It stops as soon as it is caught.
  const count = useFrames(route?.steps ?? egg.loop, isCaught || !!isStill)
  const step = route?.steps[Math.min(count, route.steps.length - 1)]
  const walks = step && !isStill
  const isGone = !!route && count >= route.steps.length
  /** Where the left of the dog is, in its widths, after that many steps. */
  const getX = (steps: number) =>
    route ? getLength(route.steps.slice(0, steps)) - 1 : 0

  useEffect(() => {
    if (!egg.stop) return
    void loadPicture("wheel-rainbow")
    void loadPicture("puddle")
  }, [egg.stop])

  useEffect(() => {
    if (isGone && isPresent) onEscape()
  }, [isGone, isPresent]) // eslint-disable-line react-hooks/exhaustive-deps

  useIsomorphicLayoutEffect(() => {
    const place = () => {
      const { innerWidth, innerHeight } = window
      const size = getSize()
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
          (hasPaws
            ? size * PAWS
            : anchor && egg.pose === "sit"
              ? size * SEAT
              : 0),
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
      {walks && count >= route.puddle.from && (
        <m.div
          className={css.puddle}
          data-dry={count >= route.puddle.to ? "" : undefined}
          style={{ fontSize: size, left: getX(route.puddle.from) * size }}
          exit={{ opacity: 0 }}
        />
      )}
      <div
        className={css.hidingPlace}
        data-pose={egg.pose}
        style={{
          left,
          top,
          width: size,
          height: size,
          // The smoke goes out of its box.
          overflow: isCaught ? "visible" : undefined,
        }}
      >
        <m.button
          type="button"
          aria-label={label}
          className={css.dog}
          onClick={onClick}
          style={{ visibility }}
          initial={egg.isThere ? false : hidden}
          animate={{
            x: crosses
              ? window.innerWidth - left
              : walks
                ? getX(count + 1) * size - left
                : 0,
            y: 0,
          }}
          onAnimationComplete={() => crosses && isPresent && onEscape()}
          exit={exit}
          transition={
            crosses
              ? { duration: distance / speed, delay: 0.3, ease: "linear" }
              : walks
                ? { duration: step.ms / 1000, ease: "linear" }
                : isRunning
                  ? { duration: 1.4, delay: 0.3, ease: "easeOut" }
                  : { type: "spring", stiffness: 260, damping: 18 }
          }
        >
          {crosses ? (
            <span className={css.gallop} />
          ) : step?.isStop ? (
            <Drawing
              name={`${egg.key}-rainbow`}
              frame={step.frame}
              count={RAINBOW_FRAMES}
              width="110%"
            />
          ) : step ? (
            <Drawing
              name={`${egg.key}-loop`}
              frame={step.frame}
              count={WALK_FRAMES}
            />
          ) : egg.loop ? (
            <Drawing
              name={`${egg.key}-loop`}
              frame={count % egg.loop.length}
              count={egg.loop.length}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getPicture(egg.gallops ? "lost" : egg.key)}
              alt=""
              draggable={false}
            />
          )}
        </m.button>
        {smoke}
      </div>
    </>
  )
}

interface IDrawingProps {
  /** Its line of drawings in public/images/dogs. */
  name: string
  frame: number
  count: number
  width?: string
}

function Drawing({ name, frame, count, width }: IDrawingProps) {
  return (
    <span
      className={css.loop}
      style={{
        width,
        backgroundImage: `url(/images/dogs/${name}.webp)`,
        backgroundSize: `${count * 100}% 100%`,
        backgroundPositionX: `${(frame * 100) / (count - 1)}%`,
      }}
    />
  )
}

/**
 * Counts the drawings played so far. They do not all last the same time: a
 * list of durations starts again at its end, a list of steps does not.
 */
function useFrames(frames: number[] | Step[] = [], isStopped: boolean) {
  const [count, setCount] = useState(0)
  const frame = frames[count] ?? frames[count % frames.length]
  const duration =
    typeof frame === "number"
      ? frame
      : count < frames.length
        ? frame?.ms
        : undefined

  useEffect(() => {
    if (isStopped || !duration) return
    const timer = setTimeout(() => setCount(count + 1), duration)
    return () => clearTimeout(timer)
  }, [count, isStopped, duration])

  return count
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
