import { type CSSProperties } from "react"

import { cN } from "@/lib"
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
import css from "./typewriter.module.scss"

/** Distance between two keys, and what each row is shifted by. */
const GAP = 61
const SHIFTS = [0, 18, -26]
const LONGEST_ROW = 10

/** The long arms that strike the paper: where they start, at the bottom. */
const ARMS = Array.from({ length: 19 }, (_, i) => i - 9)

/** The first name takes the room it needs, and the last name comes after. */
const getWidth = ({ length }: string) => Math.min(18, Math.max(6, length)) + 1

export default function Typewriter() {
  const { text, values, struck, isSent } = useContactForm()
  const { typewriter } = text
  const thanks = useThanks()

  return (
    <>
      <div className={css.desk} />
      <h1 className={css.title}>{typewriter.title}</h1>
      <Links className={css.links} />

      {/* A second sheet, behind the machine. */}
      <Situation className={css.facts} />

      {/* The paper goes behind the machine. */}
      <div className={css.slot}>
        <div className={css.feed}>
          <div
            className={cN(css.sheet, css.letter)}
            style={
              { "--first": `${getWidth(values.firstname)}ch` } as CSSProperties
            }
          >
            <label className={css.line}>
              <b>{typewriter.from}</b>
              <Field
                name="firstname"
                placeholder={typewriter.firstname}
                className={css.firstname}
              />
              <Field name="lastname" placeholder={typewriter.lastname} />
            </label>
            <label className={css.line}>
              <b>{typewriter.to}</b>
              <Field name="reach" placeholder={typewriter.reach} />
            </label>
            <Message className={css.message} placeholder={typewriter.message} />
          </div>
          {isSent && (
            <Thanks className={cN(css.sheet, css.answer)}>
              <p>
                {thanks} <span>{text.soon}</span>
              </p>
              <Again />
            </Thanks>
          )}
        </div>
      </div>

      <div className={css.machine}>
        <Body />
        <span className={css.brand} aria-hidden>
          Polémil
        </span>
        <div className={css.keyboard} aria-hidden>
          {typewriter.keyboard.map((row, i) => (
            <div
              key={row}
              style={
                {
                  "--left": 100 + ((LONGEST_ROW - row.length) * GAP) / 2 + SHIFTS[i],
                } as CSSProperties
              }
            >
              {Array.from(row).map((letter) => (
                <kbd key={letter} data-down={struck?.letter === letter}>
                  {letter}
                </kbd>
              ))}
            </div>
          ))}
        </div>
        <Seat className={css.seat} />
        <Send className={css.send}>{typewriter.send}</Send>
      </div>
    </>
  )
}

const Body = () => (
  <svg viewBox="0 0 1000 330" className={css.body} aria-hidden>
    <defs>
      <linearGradient id="typewriter-roll" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#746b83" />
        <stop offset=".3" stopColor="#352b42" />
        <stop offset="1" stopColor="#120c1c" />
      </linearGradient>
    </defs>
    <path d="M-30 300H1050L1090 330H-70Z" fill="#5d4394" />
    <g className={css.lever}>
      <path
        d="M96 20 40-34"
        stroke="#d8d3e0"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="38" cy="-36" r="13" fill="#241a35" />
    </g>
    <path d="M60-2h44v60H60zM896-2h44v60h-44z" fill="#241a35" />
    <path d="M66-2h7v60h-7zM902-2h7v60h-7z" fill="#57496b" />
    <rect
      x="104"
      y="4"
      width="792"
      height="48"
      rx="8"
      fill="url(#typewriter-roll)"
    />
    <path
      d="M150 46H850L872 66Q934 72 946 120L990 296Q996 330 964 330H36Q4 330 10 296L54 120Q66 72 128 66Z"
      fill="#e2452f"
    />
    <path
      d="M150 46H850L872 66Q934 72 946 120L950 138Q936 92 872 88H128Q64 92 50 138L54 120Q66 72 128 66Z"
      fill="#f4705a"
    />
    <path d="M330 58H670L644 122H356Z" fill="#241a35" />
    <path
      d={ARMS.map((i) => `M${500 + i * 9} 118 ${500 + i * 15} 66`).join("")}
      stroke="#8d859c"
      strokeWidth="3"
    />
    <path d="M462 52H538L530 72H470Z" fill="#d8d3e0" />
    <path d="M340 58H660" stroke="#241a35" strokeWidth="7" />
    <path d="M340 62H660" stroke="#b3261a" strokeWidth="3" />
    <path d="M86 130H914L956 306H44Z" fill="#b02c1b" />
    <path d="M86 130H914L917 140H83Z" fill="#8c1f12" />
  </svg>
)
