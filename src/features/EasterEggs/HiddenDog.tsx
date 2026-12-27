import {
  AnimatePresence,
  motion as m,
  useIsPresent,
  useReducedMotion,
} from "framer-motion"
import { type CSSProperties, useEffect, useState } from "react"
import { useIsomorphicLayoutEffect } from "usehooks-ts"

import css from "./easterEggs.module.scss"
import {
  type Egg,
  findAnchor,
  GALLOP_SPEED,
  getPicture,
  getSize,
  LINES,
  loadPicture,
  PAWS,
  SEAT,
} from "./eggs"
import Halo from "./Halo"
import { getLength, getRoute, LOW_HEAD } from "./route"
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

/** Up from behind the edge, then down onto it: in step with the styles. */
const HOP = {
  duration: 0.62,
  times: [0, 0.62, 1],
  ease: ["easeOut", "easeIn"],
}

/** A dog out of its hiding place, waiting to be clicked. */
export default function HiddenDog({
  egg,
  label,
  onCatch,
  onEscape,
}: IHiddenDogProps) {
  const [box, setBox] = useState<{
    left: number
    top: number
    size: number
    /** How far below the edge it jumps from it lands. */
    drop: number
  }>()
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
    () => egg.walk && getRoute(egg, window.innerWidth / getSize())
  )
  // It stops as soon as it is caught.
  const index = useFrames(
    route?.steps.map(({ ms }) => ms) ?? egg.loop,
    route?.loopFrom ?? egg.loopFrom,
    isCaught || !!isStill
  )
  const step = route?.steps[index]
  const walks = step && !isStill
  // Shy: her drawings make her come up little by little.
  const peeps = !!egg.loopFrom && !isStill
  /** Where the left of the dog is, in its widths, after that many steps. */
  const getX = (steps: number) =>
    route ? getLength(route.steps.slice(0, steps)) - 1 : 0

  useEffect(() => {
    if (!egg.stop) return
    void loadPicture("dizzy-halo")
    void loadPicture("wheel-rainbow")
    void loadPicture("wheel-shake")
    void loadPicture("wheel-rest")
    void loadPicture("puddle")
  }, [egg.stop])

  useIsomorphicLayoutEffect(() => {
    const place = () => {
      const { innerWidth, innerHeight } = window
      const size = getSize()
      const anchor = findAnchor(egg.anchor)?.getBoundingClientRect()
      const centre = anchor ? anchor.left + anchor.width / 2 : innerWidth / 2
      // The line the dog stands on, or hides behind.
      const line = anchor ? anchor.top : innerHeight
      const drop = egg.hops && anchor ? anchor.height : 0

      setBox({
        size,
        drop,
        left: Math.max(
          MARGIN,
          Math.min(innerWidth - size - MARGIN, centre - size / 2)
        ),
        // The paws of a head hang in front of what it hides behind.
        top:
          Math.max(MARGIN, Math.min(innerHeight, line) - size) +
          (hasPaws
            ? size * PAWS
            : drop ||
              (anchor && egg.pose === "sit" ? size * SEAT : 0)),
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
  }, [egg, hasPaws])

  if (!box) return null
  const { size, left, top, drop } = box
  const hops = drop > 0 && !isStill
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
      {walks && index >= route.puddle.from && (
        <m.div
          className={css.puddle}
          data-dry={index >= route.puddle.to ? "" : undefined}
          style={{ fontSize: size, left: getX(route.puddle.from) * size }}
          exit={{ opacity: 0 }}
        />
      )}
      <div
        className={css.hidingPlace}
        data-pose={egg.pose}
        data-hops={hops || undefined}
        style={{
          "--drop": `${drop}px`,
          left,
          top,
          width: size,
          height: size,
          // The smoke goes out of its box.
          overflow: isCaught ? "visible" : undefined,
          // Her ears come from behind the edge, not from the room of her paws.
          clipPath:
            peeps && index === 0 && !isCaught
              ? `inset(0 0 ${PAWS * 100}%)`
              : undefined,
        } as CSSProperties}
      >
        {hops && !isCaught && <span className={css.shade} />}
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
                ? getX(index + 1) * size - left
                : 0,
            y: hops ? [size, -0.26 * size, 0] : 0,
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
                  : hops
                    ? HOP
                    : { duration: 0.45, ease: "easeOut" }
          }
        >
          {crosses ? (
            <span className={css.gallop} />
          ) : step ? (
            <Drawing
              name={`${egg.key}-${step.line}`}
              frame={step.frame}
              count={LINES[step.line]}
              // Room for the rainbow.
              width={step.line === "rainbow" ? "110%" : undefined}
            />
          ) : egg.loop ? (
            <Drawing
              name={`${egg.key}-loop`}
              frame={
                isStill && egg.loopFrom
                  ? egg.loopFrom
                  : (egg.frames?.[index] ?? index)
              }
              count={egg.frames ? Math.max(...egg.frames) + 1 : egg.loop.length}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getPicture(egg.gallops ? "lost" : egg.key)}
              alt=""
              draggable={false}
            />
          )}
          <AnimatePresence>
            {walks && index < route.haloTo && (
              <Halo isLow={step.line === "loop" && step.frame === LOW_HEAD} />
            )}
          </AnimatePresence>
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
 * Plays drawings that do not all last the same time, then starts again from the
 * one numbered `loopFrom`. Returns the number of the current one.
 */
function useFrames(durations: number[] = [], loopFrom = 0, isStopped: boolean) {
  const [index, setIndex] = useState(0)
  const { length } = durations
  const duration = durations[index]

  useEffect(() => {
    if (isStopped || !duration) return
    const timer = setTimeout(() => {
      setIndex(index + 1 < length ? index + 1 : loopFrom)
    }, duration)
    return () => clearTimeout(timer)
  }, [index, isStopped, duration, length, loopFrom])

  return index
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
  // From the middle of the dot, at its size.
  const x = start.left + (start.width - size) / 2
  const y = start.top + (start.height - size) / 2
  const end = floor - size
  const duration = (left - x) / speed
  // It rolls without sliding.
  const turns = (left - x) / (Math.PI * size)

  return (
    <m.svg
      viewBox="0 0 36 36"
      className={css.ball}
      style={{ width: size, height: size }}
      initial={{ x, y, scale: start.width / size }}
      animate={{
        x: left,
        y: [y, end, end - 120, end, end - 40, end],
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
