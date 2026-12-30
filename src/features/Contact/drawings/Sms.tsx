import { type CSSProperties } from "react"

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
import css from "./sms.module.scss"

/** Length of a text message, after which another one starts. */
const PAGE = 160
/** Lengths of the snake, in hundredths of the way round. */
const SNAKE = { min: 5, max: 74, meal: 5, letters: 5 }

/** The snake eats the letters: the longer the message, the longer it gets. */
export default function Sms() {
  const { text, values, isSent, cursor } = useContactForm()
  const { sms } = text
  const thanks = useThanks()
  const { length } = values.message

  const snake = Math.min(
    SNAKE.max,
    SNAKE.min +
      length / SNAKE.letters +
      (cursor.chore === "feed" ? SNAKE.meal : 0)
  )
  /** Under the title, and still there once the message is gone. */
  const card = <Situation className={css.card} />
  const count = `${length % PAGE}/${Math.floor(length / PAGE) + 1}`

  return (
    <>
      <div
        className={css.snake}
        style={{ "--snake": snake } as CSSProperties}
        aria-hidden
      >
        <svg viewBox="0 0 1440 780" fill="none">
          <mask id="sms-cells" maskUnits="userSpaceOnUse" width="1440" height="780">
            <path
              d="M112 88V678H1410V88Z"
              stroke="#fff"
              strokeWidth="20"
              strokeDasharray="20 4"
            />
          </mask>
          <path className={css.track} d="M112 88H1410V678H112Z" />
          <g mask="url(#sms-cells)">
            <path
              className={css.body}
              d="M112 88V678H1410V88Z"
              pathLength="100"
            />
          </g>
          {/* Moved along the track by the styles. */}
          <g className={css.head} shapeRendering="crispEdges">
            <path d="M-18-14H10v4h8v20h-8v4h-28z" fill="currentColor" />
            <path d="M-2-10h8v8h-8zM-2 2h8v8h-8z" fill="var(--page-bg)" />
          </g>
        </svg>
      </div>

      {!isSent ? (
        <div className={css.screen}>
          <h1>{sms.title}</h1>
          <Links className={css.links} />
          {card}
          <label className={css.line}>
            <span>{sms.from}</span>
            <Field
              name="firstname"
              placeholder={sms.firstname}
              className={css.firstname}
            />
            <Field name="lastname" placeholder={sms.lastname} />
          </label>
          <label className={css.line}>
            <span>{sms.to}</span>
            <Field name="reach" placeholder={sms.reach} />
          </label>
          <hr />
          <Message className={css.message} placeholder={sms.message} />
        </div>
      ) : (
        <Thanks className={css.answer}>
          <svg viewBox="0 0 28 18" shapeRendering="crispEdges" aria-hidden>
            <path d="M0 0H28V18H0Z" fill="currentColor" />
            <path
              d="M2 2H26V4H24V6H22V7H20V8H18V9H16V10H12V9H10V8H8V7H6V6H4V4H2ZM2 6H3V7H5V8H7V9H9V10H11V12H17V10H19V9H21V8H23V7H25V6H26V16H2Z"
              fill="var(--page-bg)"
            />
          </svg>
          <p>
            {thanks} <span>{text.soon}</span>
          </p>
          <Again />
        </Thanks>
      )}
      {isSent && card}

      <Send className={css.send}>{sms.send}</Send>
      <p className={css.count} aria-hidden>
        {isSent ? sms.sent : cursor.chore === "network" ? sms.network : count}
      </p>
      <Seat className={css.seat} />
      <div className={css.pixels} />
    </>
  )
}
