import { useRouter } from "next/router"
import { useEffect, useMemo, useState } from "react"

import { cN } from "@/lib"
import { type Chore } from "../devices"
import {
  Again,
  Field,
  Links,
  Message,
  Seat,
  Send,
  Situation,
  Thanks,
  useThanks,
} from "../parts"
import { useContactForm } from "../useContact"
import { type Topic } from "../useSpeech"
import css from "./minitel.module.scss"
import { BOX, getMosaic, type Shape } from "./mosaic"

/** In francs: the first minute is due, then the seconds. */
const FIRST_MINUTE = 0.37
const PER_SECOND = 0.37 / 60

const COLORS = {
  red: "#ff4a4a",
  white: "#fff",
  green: "#5cff7a",
  blue: "#2b35ff",
  pink: "#ff5cf0",
  cyan: "#4af0f0",
  yellow: "#ffe94a",
}
const PALETTE = Object.values(COLORS)

/** What the arrow turns into for a moment, depending on what he says. */
const REACTIONS: Partial<Record<Topic, [Shape, string]>> = {
  job: ["job", COLORS.green],
  project: ["project", COLORS.yellow],
  long: ["tick", COLORS.green],
  phoneOnly: ["phone", COLORS.cyan],
  copy: ["letter", COLORS.white],
  notYet: ["warning", COLORS.red],
  firstname: ["warning", COLORS.red],
  lastname: ["warning", COLORS.red],
  noReach: ["warning", COLORS.red],
  badReach: ["warning", COLORS.red],
  typo: ["warning", COLORS.red],
  failed: ["warning", COLORS.red],
}

const CHORES: Partial<Record<Chore, Shape>> = {
  coffee: "coffee",
  ghost: "ghost",
}

/** The colour test of the banner: 20 x 5 cells, a few of them missing. */
const TEST_CARD = Array.from({ length: 100 }, (_, i) => ({
  x: Math.floor(i / 5),
  y: i % 5,
})).filter(
  ({ x, y }) => !(x % 4 === 0 && y % 4 === 0) && !(x % 4 === 2 && y === 2)
)

export default function Minitel() {
  const { text, isSent, line, mood, cursor } = useContactForm()
  const { minitel } = text
  const { chore, turn } = cursor
  const thanks = useThanks()

  // The situation has the place of the first question.
  const answer = text.said.welcome.includes(line) ? "" : line

  const [shape, color] = isSent
    ? (["heart", COLORS.red] as const)
    : chore
      ? [CHORES[chore], COLORS.cyan]
      : ((mood && REACTIONS[mood]) ?? [undefined, COLORS.pink])
  const { mosaic, shade } = useMemo(
    () => getMosaic(turn, shape),
    [turn, shape]
  )

  return (
    <>
      <div className={css.banner}>
        <h1>
          <span>3615</span> POLEMIL
        </h1>
        <svg viewBox="0 0 20 5" shapeRendering="crispEdges" aria-hidden>
          {TEST_CARD.map(({ x, y }) => (
            <rect
              key={`${x} ${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              fill={PALETTE[(x * 2 + y + 6) % PALETTE.length]}
            />
          ))}
        </svg>
      </div>

      <div className={css.panel}>
        <div className={css.screen} style={{ background: color }} aria-hidden>
          <svg viewBox={BOX} shapeRendering="crispEdges" data-eye="">
            <path d={shade} fill={COLORS.blue} />
            <path d={mosaic} fill="#0b0b18" />
          </svg>
          {answer && <p>{answer}</p>}
        </div>
        <Situation className={css.facts} />
      </div>

      {!isSent ? (
        <div className={css.fields}>
          <label className={css.line}>
            <span>{minitel.firstname}</span>
            <Field name="firstname" />
          </label>
          <label className={css.line}>
            <span>{minitel.lastname}</span>
            <Field name="lastname" />
          </label>
          <label className={css.line}>
            <span>{minitel.reach}</span>
            <Field name="reach" />
          </label>
          <label className={css.text}>
            <span>{minitel.text}</span>
            <Message className={css.message} placeholder={minitel.message} />
          </label>
        </div>
      ) : (
        <Thanks className={cN(css.fields, css.answer)}>
          <p>
            {thanks} <span>{text.soon}</span>
          </p>
          <p>{minitel.over}</p>
          <Again />
        </Thanks>
      )}

      <div className={css.bottom}>
        <Cost isPaid={isSent} isReset={chore === "meter"} />
        <Links className={css.links} />
        <Seat className={css.seat} />
        {!isSent && (
          <>
            <span className={css.then} aria-hidden>
              {minitel.then}
            </span>
            <Send className={css.send}>{minitel.send}</Send>
          </>
        )}
      </div>
      <div className={css.scanlines} />
    </>
  )
}

/** The meter runs from the first second, as it did. */
function Cost({ isPaid, isReset }: { isPaid: boolean; isReset: boolean }) {
  const { minitel } = useContactForm().text
  const { locale } = useRouter()
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (isPaid) return
    const clock = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(clock)
  }, [isPaid])

  const cost = isReset ? 0 : FIRST_MINUTE + seconds * PER_SECOND
  return (
    <span className={css.cost} aria-hidden>
      {isPaid
        ? minitel.paid
        : minitel.cost.replace(
            "{price}",
            cost.toLocaleString(locale, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          )}
    </span>
  )
}
