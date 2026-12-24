import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"

import { type ContactLines } from "@/content/types"
import css from "./helper.module.scss"

interface IHelperProps {
  children: ReactNode
  lines: ContactLines
  /** The message could not be sent. */
  hasFailed?: boolean
  /** The visitor has just written: the form is replaced by the thanks. */
  hasWritten?: boolean
  /** The visitor wrote on an earlier visit. */
  isBack?: boolean
}

type Field = HTMLInputElement | HTMLTextAreaElement

/** The page has slid in (0.5s), and he has popped out: see helper.module.scss. */
const WELCOME_MS = 1500
/** A pause in the typing. */
const PAUSE_MS = 1800

/**
 * Polémil, the cursor of the home page, stands beside the contact form and
 * helps. On a computer he follows the field being filled, on smaller screens he
 * stays above the fields. He only repeats what the form already tells, so he is
 * hidden from screen readers.
 */
export default function Helper({
  children,
  lines,
  hasFailed,
  hasWritten,
  isBack,
}: IHelperProps) {
  const root = useRef<HTMLDivElement>(null)
  const [said, setSaid] = useState("")
  const [isTalking, setIsTalking] = useState(false)
  const [top, setTop] = useState<number>()
  const turns = useRef(new Map<string[], number>())
  const hush = useRef<ReturnType<typeof setTimeout>>()

  const say = useCallback((list: string[], name = "") => {
    // The first sentence is drawn, the others follow, so that none comes twice in a row.
    const last = turns.current.get(list)
    const turn = last ?? Math.floor(Math.random() * list.length)
    turns.current.set(list, turn + 1)

    const text = list[turn % list.length].replace("{name}", () => name)
    setSaid(text)
    setIsTalking(true)
    clearTimeout(hush.current)
    hush.current = setTimeout(
      () => setIsTalking(false),
      Math.max(5200, 1300 + text.length * 50)
    )
  }, [])

  useEffect(() => () => clearTimeout(hush.current), [])

  useEffect(() => {
    const welcome = isBack
      ? lines.again
      : hasWritten
        ? lines.sent
        : lines.welcome
    // Unless a field already made him talk.
    const timer = setTimeout(
      () => turns.current.size || say(welcome),
      WELCOME_MS
    )
    return () => clearTimeout(timer)
  }, [say, lines, isBack, hasWritten])

  useEffect(() => {
    if (hasFailed) say(lines.failed)
  }, [say, lines, hasFailed])

  useEffect(() => {
    const element = root.current!
    const listeners = new AbortController()
    const { signal } = listeners
    let pause: ReturnType<typeof setTimeout>
    let isRefused = false

    const follow = (field: Field) => {
      const { top: rootTop } = element.getBoundingClientRect()
      const box = field.getBoundingClientRect()
      setTop(box.top - rootTop + Math.min(box.height / 2, 28))
    }
    const isField = (target: EventTarget | null): target is Field =>
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement

    element.addEventListener(
      "focusin",
      ({ target }) => {
        if (!isField(target)) return
        follow(target)
        if (isRefused) return // he is saying what is missing
        if (target.name === "email") {
          const name = target.form
            ?.querySelector<HTMLInputElement>("[name=firstname]")
            ?.value.trim()
          if (name) say(lines.emailTo, name.slice(0, 24))
          else say(lines.email)
        }
        if (target.name === "phone") say(lines.phone)
        if (target.name === "message" && !target.value) say(lines.message)
      },
      { signal }
    )

    element.addEventListener(
      "focusout",
      ({ target }) => {
        if (
          isField(target) &&
          target.name === "email" &&
          target.value &&
          !target.validity.valid
        ) {
          // After the field that takes the focus has had its say.
          setTimeout(() => !signal.aborted && say(lines.badEmail))
        }
      },
      { signal }
    )

    element.addEventListener(
      "input",
      ({ target }) => {
        clearTimeout(pause)
        if (!isField(target) || target.name !== "message") return
        const { length } = target.value.trim()
        pause = setTimeout(
          () =>
            say(
              length < 15
                ? lines.short
                : length < 60
                  ? lines.medium
                  : lines.long
            ),
          PAUSE_MS
        )
      },
      { signal }
    )

    // Fired on every wrong field, in order: the browser shows the first one.
    element.addEventListener(
      "invalid",
      ({ target }) => {
        if (isRefused || !isField(target)) return
        isRefused = true
        setTimeout(() => (isRefused = false), 100)
        clearTimeout(pause)
        follow(target)
        const { missing } = lines
        if (target.name === "email" && target.value) say(lines.badEmail)
        else if (target.name in missing) {
          say(missing[target.name as keyof typeof missing])
        }
      },
      { signal, capture: true }
    )

    return () => {
      listeners.abort()
      clearTimeout(pause)
    }
  }, [say, lines])

  return (
    <div ref={root} className={css.root}>
      <div className={css.strip} aria-hidden>
        <div
          className={css.polemil}
          style={
            top === undefined
              ? undefined
              : ({ "--top": `${top}px` } as CSSProperties)
          }
        >
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path d="M3 2l17 9-8 2-3 8z" />
          </svg>
          <span>Polémil</span>
          <p className={css.said} data-on={isTalking}>
            {said}
          </p>
        </div>
      </div>
      {children}
    </div>
  )
}
