import { type CSSProperties, useEffect, useRef } from "react"

import { type Pages, type WheelItem } from "@/content/types"
import { cN } from "@/lib"
import { useEasterEggs } from "@/features/EasterEggs"
import css from "./stack.module.scss"
import useDizziness from "./useDizziness"
import useWheel from "./useWheel"

interface IStackProps {
  page: Pages["stack"]
  items: WheelItem[]
}

/** The page opens on the second notch: the most used technology. */
const START = 1
/** Time to turn the wheel from one end to the other and make a dog dizzy. */
const SPIN_MS = 6000

/** Like the eyes of the dizzy dog. */
const SPIRAL = Array.from({ length: 240 }, (_, i) => {
  const angle = (i / 239) * 3 * 2 * Math.PI
  const radius = 6 + (i / 239) * 72
  const x = (radius * Math.cos(angle)).toFixed(1)
  const y = (radius * Math.sin(angle)).toFixed(1)
  return `${i ? "L" : "M"}${x} ${y}`
}).join("")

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

      <div
        data-disc
        className={css.disc}
        style={{ "--dizzy": dizziness } as CSSProperties}
      >
        <svg viewBox="-100 -100 200 200" className={css.spiral} aria-hidden>
          <circle r="100" />
          <path d={SPIRAL} />
        </svg>
        <div className={css.hub}>
          {"text" in hub ? (
            <p>{hub.text}</p>
          ) : (
            <>
              <strong>{hub.count}</strong>
              <span>{hub.label}</span>
            </>
          )}
        </div>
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
        {name}, {"text" in hub ? hub.text : `${hub.count} ${hub.label}`}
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
