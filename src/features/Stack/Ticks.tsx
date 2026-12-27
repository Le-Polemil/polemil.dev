import { type PointerEvent } from "react"

import css from "./stack.module.scss"

interface ITicksProps {
  count: number
  current: number
  onPick: (index: number) => void
}

/** Angle, in degrees, of the last tick. The first one is at the opposite. */
const END = 36
/** Ends of a tick, the radius of the disc being 100. */
const INNER = 91
const OUTER = 94
/** Ticks that fade out at the top, and as many at the bottom. */
const FADED = 6

/** A scrollbar along the edge of the disc: one tick per notch. */
export default function Ticks({ count, current, onPick }: ITicksProps) {
  const step = (2 * END) / (count - 1)

  function pick(event: PointerEvent<SVGPathElement>) {
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect()
    const x = event.clientX - box.left - box.width / 2
    const y = event.clientY - box.top - box.height / 2
    const angle = (Math.atan2(y, x) * 180) / Math.PI
    const index = Math.round((angle + END) / step)
    onPick(Math.max(0, Math.min(count - 1, index)))
  }

  function onPointerDown(event: PointerEvent<SVGPathElement>) {
    // A finger is not precise enough: useWheel turns the wheel, as anywhere else.
    if (event.button || event.pointerType === "touch") return
    event.currentTarget.setPointerCapture(event.pointerId)
    pick(event)
  }

  function onPointerMove(event: PointerEvent<SVGPathElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event)
  }

  const middle = (INNER + OUTER) / 2
  const x = (middle * Math.cos((END * Math.PI) / 180)).toFixed(2)
  const y = (middle * Math.sin((END * Math.PI) / 180)).toFixed(2)

  return (
    <svg viewBox="-100 -100 200 200" className={css.ticks} aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <line
          key={index}
          x1={INNER}
          x2={OUTER}
          transform={`rotate(${(index * step - END).toFixed(2)})`}
          data-current={index === current || undefined}
          opacity={Math.min(1, (Math.min(index, count - 1 - index) + 1) / FADED)}
        />
      ))}
      <path
        data-ticks
        d={`M${x} -${y}A${middle} ${middle} 0 0 1 ${x} ${y}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
      />
    </svg>
  )
}
