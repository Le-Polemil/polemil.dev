import { useEffect, useState } from "react"

import css from "./easterEggs.module.scss"

/** public/images/dogs/smoke.webp: how long each frame stays, in milliseconds. */
const FRAMES = [70, 70, 90, 80, 90, 130, 110, 110, 120, 130]
const sum = (list: number[]) => list.reduce((total, ms) => total + ms, 0)

/** Milliseconds: the smoke lasts this long, and its fourth frame hides the dog. */
export const SMOKE = sum(FRAMES)
export const COVERED = sum(FRAMES.slice(0, 3))

/** A frame, for a dog of 1, and how far it goes below the ground. */
const WIDTH = 1.647
const HEIGHT = 2.055
const BELOW = 0.077

/** Smoke bombs go off at the feet of the dog, and the cloud takes it away. */
export default function Smoke({ size }: { size: number }) {
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setFrame(frame + 1), FRAMES[frame])
    return () => clearTimeout(timer)
  }, [frame])

  if (frame >= FRAMES.length) return null
  return (
    <span
      className={css.smoke}
      style={{
        width: size * WIDTH,
        height: size * HEIGHT,
        left: (size * (1 - WIDTH)) / 2,
        bottom: -size * BELOW,
        backgroundPositionX: `${(frame / (FRAMES.length - 1)) * 100}%`,
      }}
    />
  )
}
