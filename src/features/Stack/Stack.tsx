import { type CSSProperties, useEffect, useRef } from "react"

import { type Pages, type WheelItem } from "@/content/types"
import { cN } from "@/lib"
import { useEasterEggs } from "@/features/EasterEggs"
import css from "./stack.module.scss"
import useDizziness from "./useDizziness"
import useWheel from "./useWheel"
import Ticks from "./Ticks"

interface IStackProps {
  page: Pages["stack"]
  items: WheelItem[]
}

/** The page opens on the second notch: the most used technology. */
const START = 1
/** Time to turn the wheel from one end to the other and make a dog dizzy. */
const SPIN_MS = 6000

/** A hypnotist's spiral: arms that widen up to the edge of the disc. */
const ARMS = [0, 1, 2]
const ARM = (() => {
  const TURNS = 3
  const POINTS = 360
  const getRadius = (t: number) => 92 * t ** 1.5
  const getPoint = (radius: number, t: number) => {
    const angle = t * TURNS * 2 * Math.PI
    const x = (radius * Math.cos(angle)).toFixed(1)
    const y = (radius * Math.sin(angle)).toFixed(1)
    return `${x} ${y}`
  }
  // Up along one side of the arm, back along the other, up to the same edge.
  const steps = Array.from({ length: POINTS + 1 }, (_, i) => i / POINTS)
  const width = 0.4 / ARMS.length / TURNS
  const outer = steps.map((t) => getPoint(getRadius(Math.min(1, t + width)), t))
  const inner = steps.map((t) => getPoint(getRadius(t), t)).reverse()
  return `M${[...outer, ...inner].join("L")}Z`
})()

/** The wheel also holds the AI tools and the unused skills, which are not counted here. */
const NOT_COUNTED = ["ai", "rest"]

/** A wheel of skills. The one facing right is written large. */
export default function Stack({ page, items }: IStackProps) {
  const main = useRef<HTMLElement>(null)
  const { current, turnTo, turnBy } = useWheel(main, items.length, START)
  const dizziness = useDizziness(current)
  const { hub, name, proof, shortProof } = items[current]

  const { reveal } = useEasterEggs()
  const ends = useRef({ first: -Infinity, last: -Infinity })
  useEffect(() => {
    if (current === 0) ends.current.first = performance.now()
    else if (current === items.length - 1) ends.current.last = performance.now()
    else return
    const { first, last } = ends.current
    if (Math.abs(first - last) < SPIN_MS) reveal("wheel")
  }, [current, items.length, reveal])

  return (
    <main ref={main} className={css.main}>
      <h1 className="sr-only">{page.heading}</h1>

      <div className={css.wheel}>
        <div
          data-disc
          className={css.disc}
          style={{ "--dizzy": dizziness } as CSSProperties}
        >
          <svg viewBox="-100 -100 200 200" className={css.spiral} aria-hidden>
            {ARMS.map((arm) => (
              <path
                key={arm}
                d={ARM}
                transform={`rotate(${(arm * 360) / ARMS.length})`}
              />
            ))}
          </svg>
          <div className={css.hub}>
            <strong>{hub.count}</strong>
            <span>{hub.label}</span>
          </div>
          <Ticks count={items.length} current={current} onPick={turnTo} />
        </div>

        <ul className={css.names}>
          {items.map((item, index) => (
            <li key={item.key}>
              <button
                type="button"
                data-name
                aria-current={index === current}
                onClick={() => turnTo(index)}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>

        <p data-proof className={css.proof}>
          <span className={css.wide}>{proof}</span>
          <span className={css.narrow}>{shortProof}</span>
        </p>

        <p className="sr-only" aria-live="polite">
          {name}, {hub.count} {hub.label}
        </p>

        <div className={css.arrows}>
          <Arrow
            label={page.previous}
            disabled={current === 0}
            onClick={() => turnBy(-1)}
          />
          <Arrow
            label={page.next}
            disabled={current === items.length - 1}
            onClick={() => turnBy(1)}
            isDown
          />
        </div>
      </div>

      <ul data-counts aria-label={page.counts} className={css.counts}>
        {items.map(
          (item, index) =>
            !NOT_COUNTED.includes(item.key) && (
              <li key={item.key}>
                <button
                  type="button"
                  aria-current={index === current}
                  onClick={() => turnTo(index)}
                >
                  <span>{item.name}</span>
                  <span>{item.hub.count}</span>
                  <span className={cN(index !== current && "sr-only")}>
                    {item.hub.label}
                  </span>
                </button>
              </li>
            )
        )}
      </ul>
    </main>
  )
}

interface IArrowProps {
  label: string
  disabled: boolean
  isDown?: boolean
  onClick: () => void
}

const Arrow = ({ label, disabled, isDown, onClick }: IArrowProps) => (
  <button
    type="button"
    aria-label={label}
    // Not `disabled`, which would lose the keyboard focus on the last notch.
    aria-disabled={disabled}
    onClick={onClick}
  >
    <svg viewBox="0 0 24 24" className={cN(isDown && css.down)}>
      <path d="M12 20V4M5 11l7-7 7 7" />
    </svg>
  </button>
)
