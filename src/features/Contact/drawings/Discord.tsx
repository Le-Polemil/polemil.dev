import Link from "next/link"
import { usePathname } from "next/navigation"
import { type ReactNode, useEffect, useRef, useState } from "react"

import LanguageSwitcher from "@/components/LanguageSwitcher"
import Logo from "@/components/Logo"
import { type ContactField } from "@/content/types"
import { Counter } from "@/features/EasterEggs"
import useNavigation, { getSection } from "@/hooks/useNavigation"
import { cN } from "@/lib"
import { ARROW_PATH } from "@/lib/popArrow"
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
import css from "./discord.module.scss"

/** Asked in this order, one at a time. */
const QUESTIONS: ContactField[] = ["firstname", "lastname", "reach", "message"]
const LAST = QUESTIONS.length - 1

/** "Comment je travaille" gives "comment-je-travaille". */
const toChannel = (label: string) => label.toLowerCase().replace(/\s+/g, "-")

/** The form is a conversation. A click on an answer lets you correct it. */
export default function Discord() {
  const { text, values, isSent, struck, line, cursor, getMissing, complain } =
    useContactForm()
  const { discord } = text
  const thanks = useThanks()
  const composer = useRef<HTMLDivElement>(null)
  const feed = useRef<HTMLDivElement>(null)

  const getNext = () => {
    const missing = getMissing()
    return missing ? QUESTIONS.indexOf(missing[0]) : LAST
  }
  // Coming from another device, some answers are already there.
  const [asked, setAsked] = useState(getNext)
  const question = isSent ? LAST : asked
  const hasMoved = useRef(false)

  function ask(next: number) {
    hasMoved.current = true
    setAsked(next)
  }

  // The box of the message takes room from the feed as it grows.
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [asked, isSent, values.message])

  useEffect(() => {
    // On arrival, the keyboard of a phone must not hide the page.
    if (!hasMoved.current) return
    composer.current?.querySelector<HTMLElement>("input, textarea")?.focus()
  }, [asked, isSent])

  /** Until the last question, the button only sends the answer. */
  function answer() {
    const next = getNext()
    if (next === asked) complain()
    else ask(next)
  }

  const nick =
    [question > 0 && values.firstname, question > 1 && values.lastname]
      .filter(Boolean)
      .join(" ")
      .trim() || discord.you
  const visitor = { name: nick, initial: Array.from(nick)[0].toUpperCase() }

  return (
    <div className={css.app}>
      <div className={css.servers} />
      <Channels />

      <div className={css.channel}>
        <h1 className={css.title}>
          # {discord.channel}
          <span>{discord.topic}</span>
        </h1>

        <div ref={feed} className={css.feed}>
          <div className={css.welcome}>
            <span aria-hidden>#</span>
            <p>{discord.welcome}</p>
            <p>{discord.start}</p>
          </div>

          {QUESTIONS.slice(0, question + 1).map((name, i) => (
            <div key={name} className={css.exchange}>
              <Post>
                <p>{discord.ask[name]}</p>
              </Post>
              {i < question && (
                <Post visitor={visitor}>
                  <button
                    type="button"
                    title={discord.fix}
                    disabled={isSent}
                    onClick={() => ask(i)}
                  >
                    {values[name]}
                  </button>
                </Post>
              )}
            </div>
          ))}

          {isSent && (
            <>
              <Post visitor={visitor}>
                {values.message && <p className={css.sent}>{values.message}</p>}
                <span className={css.reaction} aria-hidden>
                  <svg viewBox="0 0 24 24">
                    <path d={ARROW_PATH} />
                  </svg>
                  1
                </span>
              </Post>
              <Thanks className={css.answer}>
                <Post>
                  <p>
                    {thanks} {text.soon}
                  </p>
                  <Again />
                </Post>
              </Thanks>
            </>
          )}
          {/* Always under the last message, so that it stays in sight. */}
          <Situation className={css.embed} />
        </div>

        {!isSent && (
          <div className={css.bottom}>
            <div
              ref={composer}
              className={css.composer}
              // Enter goes to the next question, and starts a new line in the message.
              onKeyDown={(event) => {
                if (event.key !== "Enter" || asked === LAST) return
                event.preventDefault()
                answer()
              }}
            >
              {QUESTIONS[asked] === "message" ? (
                <Message className={css.message} placeholder={discord.message} />
              ) : (
                <Field
                  key={asked}
                  name={QUESTIONS[asked] as Exclude<ContactField, "message">}
                  placeholder={discord[QUESTIONS[asked]]}
                />
              )}
              {asked === LAST ? (
                <Send className={css.send}>{discord.send}</Send>
              ) : (
                <button type="button" className={css.send} onClick={answer}>
                  {discord.send}
                </button>
              )}
            </div>
            <p className={css.hint} aria-hidden>
              {line && (
                <>
                  <b>Polémil</b> {line}
                </>
              )}
            </p>
          </div>
        )}
      </div>

      <aside className={css.members}>
        <p>{discord.members}</p>
        <Member
          name="Polémil"
          mood={
            cursor.chore === "mute"
              ? discord.muted
              : isSent
                ? discord.reading
                : discord.online
          }
        />
        <Member
          name={nick}
          initial={visitor.initial}
          mood={struck ? discord.writing : discord.online}
        />
        <Seat className={css.seat} />
        <Links className={css.links} />
      </aside>
    </div>
  )
}

/** The menu of the site. On small screens, the usual header is there instead. */
function Channels() {
  const section = getSection(usePathname())
  return (
    <div className={css.channels}>
      <Logo className={css.logo} />
      <nav aria-label="Menu">
        {useNavigation().map(({ key, url, label }) => (
          <Link
            key={key}
            href={url}
            aria-current={url === section ? "page" : undefined}
          >
            # {toChannel(label)}
          </Link>
        ))}
      </nav>
      <div className={css.settings}>
        <LanguageSwitcher
          className={css.languages}
          linkClassName=""
          currentClassName=""
        />
        <Counter />
      </div>
    </div>
  )
}

/** Without an initial, it is the arrow of Polémil. */
function Avatar({ initial }: { initial?: string }) {
  const { turn } = useContactForm().cursor
  return (
    <span
      className={cN(css.avatar, !initial && css.his)}
      data-eye={initial ? undefined : ""}
      aria-hidden
    >
      {initial ?? (
        <svg viewBox="0 0 24 24" style={{ rotate: `${turn}deg` }}>
          <path d={ARROW_PATH} />
        </svg>
      )}
    </span>
  )
}

interface IPostProps {
  /** Without it, Polémil is the one who writes. */
  visitor?: { name: string; initial: string }
  children: ReactNode
}

const Post = ({ visitor, children }: IPostProps) => (
  <div className={css.post}>
    <Avatar initial={visitor?.initial} />
    <div>
      <p className={visitor ? css.visitor : css.polemil}>
        {visitor?.name ?? "Polémil"}
      </p>
      {children}
    </div>
  </div>
)

interface IMemberProps {
  name: string
  initial?: string
  mood: string
}

const Member = ({ name, initial, mood }: IMemberProps) => (
  <div className={css.member}>
    <Avatar initial={initial} />
    <div>
      <p>{name}</p>
      <p>{mood}</p>
    </div>
  </div>
)
