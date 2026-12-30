import { useRouter } from "next/router"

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
import { getMorse } from "./morse"
import css from "./telegram.module.scss"

const PRICE_OF_A_WORD = 0.25
/** How many letters fit on the paper strip. */
const STRIP = 34

/** What is typed comes out in Morse on the strip, and each word is counted. */
export default function Telegram() {
  const { text, values, isSent, cursor } = useContactForm()
  const { telegram } = text
  const { locale } = useRouter()
  const thanks = useThanks()

  const words = values.message.trim().split(/\s+/).filter(Boolean).length
  const isFree = isSent || cursor.chore === "price"
  const price = (words * PRICE_OF_A_WORD).toLocaleString(locale, {
    minimumFractionDigits: 2,
  })
  const typed = `${values.firstname} ${values.lastname} ${values.message}`
  const morse = getMorse(typed.trim() || "Polémil", STRIP)

  return (
    <>
      <div className={css.desk} />

      <div className={css.sheet}>
        <h1 className={css.title}>{telegram.title}</h1>
        <p className={cN(css.cell, css.words)}>
          <span>{telegram.words}</span>
          {words}
        </p>
        <p className={cN(css.cell, css.price)}>
          <span>{telegram.price}</span>
          {isFree ? telegram.free : `${price} F`}
        </p>

        <Situation className={css.recipient}>
          <p>{telegram.recipient}</p>
        </Situation>

        <label className={cN(css.cell, css.firstname)}>
          <span>{text.fields.firstname}</span>
          <Field name="firstname" />
        </label>
        <label className={cN(css.cell, css.lastname)}>
          <span>{text.fields.lastname}</span>
          <Field name="lastname" />
        </label>
        <label className={cN(css.cell, css.reach)}>
          <span>{telegram.to}</span>
          <Field name="reach" />
        </label>

        {!isSent ? (
          <>
            <label className={css.text}>
              <span>{telegram.text}</span>
              <Message className={css.message} placeholder={telegram.message} />
            </label>
            <Links className={css.links} />
          </>
        ) : (
          <>
            <Thanks className={css.answer}>
              <p>
                {thanks} {telegram.stop}
              </p>
              <p>{text.soon}</p>
              <Again />
            </Thanks>
            <span className={css.stamp} aria-hidden>
              {telegram.stamp}
            </span>
          </>
        )}
      </div>

      <div className={css.strip} aria-hidden>
        <div>
          {morse.map((code, i) => (
            <span key={i}>
              {Array.from(code).map((sign, j) => (
                <i key={j} data-long={sign === "-"} />
              ))}
            </span>
          ))}
        </div>
        <Seat className={css.seat} />
      </div>
      <Key />

      <Send className={css.send}>{telegram.send}</Send>
    </>
  )
}

/** The brass key of the telegraph, pressed at each letter. */
const Key = () => (
  <svg viewBox="0 0 520 190" className={css.key} aria-hidden>
    <defs>
      <linearGradient id="telegram-brass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe9a3" />
        <stop offset=".45" stopColor="#d59a2c" />
        <stop offset="1" stopColor="#8a5a10" />
      </linearGradient>
    </defs>
    <path d="M10 134H510L530 190H-10Z" fill="#5b2c18" />
    <path d="M10 134H510L514 146H6Z" fill="#8a4a2b" />
    <g fill="url(#telegram-brass)">
      <rect x="60" y="118" width="400" height="18" rx="4" />
      <rect x="226" y="58" width="52" height="64" rx="6" />
    </g>
    <circle cx="252" cy="78" r="8" fill="#6b430c" />
    <path d="M390 92h26v28h-26zM96 96h22v24H96z" fill="#b67d1e" />
    <g className={css.arm}>
      <rect
        x="70"
        y="68"
        width="380"
        height="17"
        rx="8"
        fill="url(#telegram-brass)"
      />
      <path d="M398 38h10v34h-10z" fill="#b67d1e" />
      <rect x="92" y="56" width="30" height="14" rx="4" fill="#8a5a10" />
      <ellipse cx="403" cy="36" rx="46" ry="13" fill="#17110f" />
      <path
        d="M357 34Q360 18 403 18T449 34Q440 44 403 44T357 34Z"
        fill="#2e2422"
      />
      <ellipse cx="392" cy="24" rx="20" ry="4" fill="#6d5a55" />
    </g>
  </svg>
)
