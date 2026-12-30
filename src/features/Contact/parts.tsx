import Link from "next/link"
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
} from "react"

import { type ContactField } from "@/content/types"
import { AUTHOR, cN } from "@/lib"
import css from "./contact.module.scss"
import { useContactForm } from "./useContact"

/*
 * The pieces every device is made of. They bring the behaviour and the layout,
 * and each device gives them its look.
 */

const AUTOCOMPLETE = {
  firstname: "given-name",
  lastname: "family-name",
  reach: "email",
}

interface IFieldProps {
  name: Exclude<ContactField, "message">
  placeholder?: string
  className?: string
}

export const Field = ({ name, ...props }: IFieldProps) => (
  <input
    {...useContactForm().bind(name)}
    autoComplete={AUTOCOMPLETE[name]}
    autoCapitalize={name === "reach" ? "none" : undefined}
    spellCheck={false}
    {...props}
  />
)

/** The box grows with the message, up to the room there is. */
export function Message({
  className,
  placeholder,
}: Pick<IFieldProps, "className" | "placeholder">) {
  const { bind, values } = useContactForm()
  return (
    <span className={cN(css.message, className)}>
      {/* The last character keeps the height of an empty last line. */}
      <span aria-hidden>{values.message}&#8203;</span>
      <textarea
        {...bind("message")}
        data-egg="bark"
        rows={1}
        placeholder={placeholder}
      />
    </span>
  )
}

export function Send({ className, ...props }: ComponentProps<"button">) {
  const { handleSendHover, status } = useContactForm()
  return (
    <button
      type="submit"
      className={cN(css.send, className)}
      onMouseEnter={handleSendHover}
      aria-disabled={status !== "writing"}
      {...props}
    />
  )
}

/** The other way to write, and what becomes of the message. */
export function Links({ className }: { className?: string }) {
  const { text, hasCopied, copyEmail, say, legalLink } = useContactForm()
  return (
    <div className={cN(css.links, className)}>
      <button
        type="button"
        onClick={copyEmail}
        onMouseEnter={() => say("copy")}
      >
        <span aria-live="polite">
          {hasCopied
            ? text.emailCopied
            : text.copyEmail.replace("{email}", AUTHOR.email)}
        </span>
      </button>
      <Link href="/legal">{legalLink}</Link>
    </div>
  )
}

/**
 * For recruiters: where, with which contract. Always there, written on an
 * object of the device. `children` come first.
 */
export function Situation({
  className,
  children,
}: {
  className: string
  children?: ReactNode
}) {
  const { situation, job } = useContactForm()
  return (
    <section
      aria-label={situation.title}
      className={cN(css.situation, className)}
    >
      {children}
      <h2>{job}</h2>
      <dl>
        {Object.values(situation.list).map(({ label, text }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** What replaces the form once the message is gone. */
export function Thanks({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // The button that had the focus is gone.
    box.current?.focus({ preventScroll: true })
    box.current?.scrollIntoView({ block: "center" })
  }, [])

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="status"
      className={cN(css.thanks, className)}
    >
      {children}
    </div>
  )
}

/**
 * Where the dog with the letter sits, once the message is really gone: 200px
 * are free above. An empty point, since the drawings around still move.
 */
export const Seat = ({ className }: { className: string }) => (
  <span data-egg="letter" className={className} aria-hidden />
)

/** The message could not be sent: `mailto` is a mail that contains it. */
export function Failure({ mailto }: { mailto: string }) {
  const { text } = useContactForm()
  const box = useRef<HTMLParagraphElement>(null)
  useEffect(() => box.current?.scrollIntoView({ block: "center" }), [])

  return (
    <p ref={box} role="alert" className={css.failure}>
      {text.error} <a href={mailto}>{AUTHOR.email}</a>
    </p>
  )
}

export function useThanks() {
  const { text, values } = useContactForm()
  return text.thanks.replace("{name}", values.firstname.trim())
}

export function Again({ className }: { className?: string }) {
  const { text, writeAgain } = useContactForm()
  return (
    <button
      type="button"
      className={cN(css.again, className)}
      onClick={writeAgain}
    >
      {text.again}
    </button>
  )
}
