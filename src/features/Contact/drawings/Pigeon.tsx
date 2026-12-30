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
import css from "./pigeon.module.scss"

/**
 * The form hangs from a wire by two clothes pegs. Once it is sent, it rolls up,
 * and the pigeon carries it away.
 */
export default function Pigeon() {
  const { text, isSent } = useContactForm()
  const { pigeon } = text
  const thanks = useThanks()

  return (
    <>
      {!isSent && (
        <>
          <h1 className={css.title}>{pigeon.title}</h1>
          <Links className={css.links} />
        </>
      )}

      {/* On small screens, it has its own wire. */}
      <div className={css.notice}>
        <Wire />
        <Situation className={css.facts}>
          <Peg />
          <Peg />
        </Situation>
      </div>

      <div className={css.line}>
        <Wire />

        <div className={css.paper}>
          <div className={css.sheet}>
            <div className={css.names}>
              <Field name="firstname" placeholder={text.fields.firstname} />
              <Field name="lastname" placeholder={text.fields.lastname} />
            </div>
            <Field name="reach" placeholder={text.fields.reach} />
            <Message className={css.message} placeholder={pigeon.message} />
          </div>
          <span className={css.rod} />
          <span className={css.rod} />
          <Peg />
          <Peg />
        </div>

        <Seat className={css.seat} />
        <Scroll className={css.scroll} />
        <div className={css.pigeon} aria-hidden>
          <Scroll className={css.held} />
          <div className={css.bird}>
            <span className={css.perched} />
            <span className={css.flying}>
              <i />
            </span>
          </div>
        </div>
      </div>

      <Send className={css.send}>{pigeon.send}</Send>

      {isSent && (
        <Thanks className={css.answer}>
          <p>
            {thanks} <span>{text.soon}</span>
          </p>
          <Again />
        </Thanks>
      )}
    </>
  )
}

const Wire = () => (
  <svg viewBox="0 0 1440 300" className={css.wire} aria-hidden>
    <path d="M-1000 143L-20 196Q720 236 1460 190L2440 129" />
  </svg>
)

const Peg = () => (
  <svg viewBox="0 0 30 66" className={css.peg} aria-hidden>
    <path d="M6 4H24L26 40 22 62H8L4 40Z" fill="#ffd15c" />
    <path d="M15 6V60M5 28H25" />
  </svg>
)

/** The form, rolled up and tied with a bow. */
const Scroll = ({ className }: { className: string }) => (
  <svg viewBox="0 0 240 64" className={className} aria-hidden>
    <g
      stroke="#23284d"
      strokeWidth="7"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect x="4" y="8" width="232" height="48" rx="12" fill="#fff3d6" />
      <path
        d="M8 40H232V46Q232 52 224 52H16Q8 52 8 46Z"
        fill="#ecd09a"
        stroke="none"
      />
      <path d="M106 6H134V58H106Z" fill="#c9462f" />
      <path
        d="M120 32Q92 0 88 26T120 32Q148 0 152 26T120 32Z"
        fill="#ee7f62"
      />
    </g>
  </svg>
)
