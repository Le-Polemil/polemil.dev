import { motion as m } from "framer-motion"

import css from "./easterEggs.module.scss"

/** Half the width and height of the ring, for a dog of 100. */
const RADIUS = { x: 31, y: 7.5 }
/** Seconds for a whole turn. */
const TURN = 1.7

// The keyframes of a turn, seen almost from the side: what is in front is
// larger.
const getOrbit = (from: number) => {
  const angles = Array.from(
    { length: 25 },
    (_, i) => (from + i / 24) * 2 * Math.PI
  )
  return {
    x: angles.map((angle) => RADIUS.x * Math.cos(angle)),
    y: angles.map((angle) => RADIUS.y * Math.sin(angle)),
    scale: angles.map((angle) => 0.95 + 0.25 * Math.sin(angle)),
  }
}
const ORBITS = [0, 0.25, 0.5, 0.75].map(getOrbit)

const STAR = Array.from({ length: 10 }, (_, i) => {
  const radius = i % 2 ? 2.9 : 6.4
  const angle = (i * Math.PI) / 5 - Math.PI / 2
  return `${radius * Math.cos(angle)},${radius * Math.sin(angle)}`
}).join(" ")

const RING = (
  <ellipse
    rx={RADIUS.x}
    ry={RADIUS.y}
    pathLength="100"
    strokeDasharray="19 6"
  />
)

/** Stars going around the head of a dizzy dog, drawn like the dogs. */
export default function Halo({ isLow }: { isLow: boolean }) {
  return (
    <m.svg
      viewBox="-42 -17 84 34"
      className={css.halo}
      data-low={isLow ? "" : undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <g className={css.ring}>
        {RING}
        {RING}
      </g>
      {ORBITS.map((orbit, star) => (
        <m.g
          key={star}
          initial={{ x: orbit.x[0], y: orbit.y[0], scale: orbit.scale[0] }}
          animate={orbit}
          transition={{
            duration: TURN,
            ease: "linear",
            repeat: Infinity,
          }}
        >
          <polygon points={STAR} className={css.star} />
        </m.g>
      ))}
    </m.svg>
  )
}
