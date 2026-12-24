import { motion as m, useReducedMotion } from "framer-motion"
import { useEffect, useState } from "react"
import { useIsomorphicLayoutEffect } from "usehooks-ts"

import css from "./easterEggs.module.scss"
import { type Egg, findAnchor, getLoop, getPicture, PAWS } from "./eggs"

interface IHiddenDogProps {
  egg: Egg
  label: string
  onCatch: () => void
}

/** Room kept between a dog and the edges of the window. */
const MARGIN = 8

/** A dog out of its hiding place, waiting to be clicked. */
export default function HiddenDog({ egg, label, onCatch }: IHiddenDogProps) {
  const [box, setBox] = useState<{ left: number; top: number; size: number }>()
  const [hasArrived, setHasArrived] = useState(false)
  const isRunning = egg.pose === "run"
  const hasPaws = egg.pose === "head"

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

  return (
    <>
      {egg.key === "ball" && <Ball left={left + size} floor={top + size} />}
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
          animate={{ x: 0, y: 0 }}
          onAnimationComplete={() => setHasArrived(true)}
          exit={{
            y: [0, -size * 0.4, -size * 0.3],
            scale: [1, 1.15, 0.4],
            opacity: [1, 1, 0],
            transition: { duration: 0.5 },
          }}
          transition={
            isRunning
              ? { duration: 1.4, delay: 0.3, ease: "easeOut" }
              : { type: "spring", stiffness: 260, damping: 18 }
          }
        >
          {egg.gallops && !hasArrived ? (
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

/** The dot of the logo falls, bounces and waits for the dog. */
function Ball({ left, floor }: { left: number; floor: number }) {
  const [start] = useState(() =>
    findAnchor("ball")?.getBoundingClientRect().toJSON()
  )
  if (!start) return null
  const end = floor - 26

  return (
    <m.span
      className={css.ball}
      initial={{ x: start.left, y: start.bottom - 20, scale: 0.4 }}
      animate={{
        x: left,
        y: [start.bottom - 20, end, end - 120, end, end - 40, end],
        scale: 1,
      }}
      exit={{ opacity: 0 }}
      transition={{
        duration: 1.1,
        ease: "linear",
        y: {
          duration: 1.1,
          times: [0, 0.4, 0.57, 0.74, 0.87, 1],
          ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"],
        },
      }}
    />
  )
}
