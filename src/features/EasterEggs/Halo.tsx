import { motion as m } from "framer-motion"

import css from "./easterEggs.module.scss"

/** Half the width and height of the drawn ring, in pixels of its picture. */
const RADIUS = { x: 120, y: 36 }
/** Size of a star in front, in the same pixels. */
const STAR = 74
/** Seconds for a whole turn. */
const TURN = 1.7

/** The keyframes of a turn, seen from the side: what is in front is larger. */
const getOrbit = (from: number) => {
  const angles = Array.from(
    { length: 25 },
    (_, i) => (from + i / 24) * 2 * Math.PI
  )
  return {
    x: angles.map((angle) => RADIUS.x * Math.cos(angle)),
    y: angles.map((angle) => RADIUS.y * Math.sin(angle)),
    scale: angles.map((angle) => 0.8 + 0.2 * Math.sin(angle)),
  }
}
/** Three stars and a spiral, in the order of their picture. */
const ORBITS = [0, 0.25, 0.5, 0.75].map(getOrbit)

/** What turns around the head of a dizzy dog. */
export default function Halo({ isLow }: { isLow: boolean }) {
  return (
    <m.svg
      viewBox="-152 -70 304 140"
      className={css.halo}
      data-low={isLow ? "" : undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* A nested svg only shows one of the drawings of a line. */}
      <svg x="-152" y="-70" width="304" height="140" viewBox="0 0 304 140">
        <image
          href="/images/dogs/dizzy-rings.webp"
          width="1216"
          height="140"
          className={css.rings}
        />
      </svg>
      {ORBITS.map((orbit, index) => (
        <m.g
          key={index}
          initial={{ x: orbit.x[0], y: orbit.y[0], scale: orbit.scale[0] }}
          animate={orbit}
          transition={{ duration: TURN, ease: "linear", repeat: Infinity }}
        >
          <svg
            x={-STAR / 2}
            y={-STAR / 2}
            width={STAR}
            height={STAR}
            viewBox={`${index * 120} 0 120 120`}
          >
            <image
              href="/images/dogs/dizzy-stars.webp"
              width="480"
              height="120"
            />
          </svg>
        </m.g>
      ))}
    </m.svg>
  )
}
