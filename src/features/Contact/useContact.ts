import {
  type ChangeEvent,
  createContext,
  type FocusEvent,
  type FormEvent,
  type MouseEvent,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { useLocalStorage } from "usehooks-ts"

import { CONTACT_MAX_LENGTHS } from "@/constants"
import {
  type ContactField,
  type Pages,
  type Situation,
} from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
import { AUTHOR } from "@/lib"
import { trackEvent } from "@/lib/visits"
import { type DeviceKey } from "./devices"
import { getMeantEmail, getReachKind } from "./reach"
import useCursor from "./useCursor"
import useSpeech, { type Topic } from "./useSpeech"

type Field = HTMLInputElement | HTMLTextAreaElement
type Values = Record<ContactField, string>

const EMPTY: Values = { firstname: "", lastname: "", reach: "", message: "" }

const MAX_LENGTHS: Record<ContactField, number> = {
  ...CONTACT_MAX_LENGTHS,
  reach: CONTACT_MAX_LENGTHS.email,
}

/** A dog answers to these, in the three languages. */
const BARK = /\b(wouf|ouaf|waf|woof|arf|bark)|гав/i

/** Whole words: `\b` does not know the Cyrillic letters. */
const words = (list: string) =>
  new RegExp(`(?<!\\p{L})(?:${list})(?!\\p{L})`, "iu")
const JOB = words(
  "postes?|cdi|cdd|recrut\\p{L}*|missions?|jobs?|hir(?:e|ing)|positions?|ваканс\\p{L}*|должност\\p{L}*"
)
const PROJECT = words(
  "projets?|projects?|sites?|websites?|appli\\p{L}*|apps?|refonte|проект\\p{L}*|сайт\\p{L}*|приложен\\p{L}*"
)
/** From this length, there is enough to answer. */
const LONG = 170

/** How long a key of the device stays down. */
const KEY_MS = 130

export default function useContact(
  text: Pages["contact"],
  device: DeviceKey | undefined
) {
  const stage = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState(EMPTY)
  const [status, setStatus] = useState<"writing" | "sending" | "sent">(
    "writing"
  )
  /** Set when the message could not be sent: a mail that already contains it. */
  const [mailto, setMailto] = useState<string>()
  /** The last letter typed, while its key is down. */
  const [struck, setStruck] = useState<{ letter: string; count: number }>()
  /** Told to screen readers: what Polémil says is hidden from them. */
  const [problem, setProblem] = useState("")
  const [hasCopied, setHasCopied] = useState(false)
  const count = useRef(0)
  const keyTimer = useRef<ReturnType<typeof setTimeout>>()
  const { reveal } = useEasterEggs()
  const [, saveLastContactId] = useLocalStorage("lastContactId", "", {
    initializeWithValue: false,
  })

  const isSent = status === "sent"
  const { line, mood, say, hush } = useSpeech(text.said)

  const strike = useCallback((typed: string) => {
    // "É" is on the key E.
    const letter = typed.slice(-1).normalize("NFD").charAt(0).toUpperCase()
    setStruck({ letter, count: count.current++ })
    clearTimeout(keyTimer.current)
    keyTimer.current = setTimeout(() => setStruck(undefined), KEY_MS)
  }, [])
  useEffect(() => () => clearTimeout(keyTimer.current), [])

  const cursor = useCursor({
    stage,
    device,
    isWatching: !isSent,
    onBored: hush,
    onStrike: strike,
  })
  const { stop, goTo, goHome } = cursor

  /** The first field that is not right, and what he says about it. */
  const getMissing = useCallback((): [ContactField, Topic] | undefined => {
    if (!values.firstname.trim()) return ["firstname", "firstname"]
    if (!values.lastname.trim()) return ["lastname", "lastname"]
    if (!getReachKind(values.reach)) {
      return ["reach", values.reach.trim() ? "badReach" : "noReach"]
    }
  }, [values])

  function handleChange({ target }: ChangeEvent<Field>) {
    const name = target.name as ContactField
    const { value } = target
    const before = values[name]
    setValues({ ...values, [name]: value })
    setProblem("")
    stop()
    if (value.length > before.length) strike(value)
    goTo(target)
    if (name !== "message") return

    if (BARK.test(value)) reveal("bark")
    const isNew = (pattern: RegExp) =>
      pattern.test(value) && !pattern.test(before)
    if (isNew(JOB)) say("job")
    else if (isNew(PROJECT)) say("project")
    else if (before.length < LONG && value.length >= LONG) say("long")
  }

  function handleFocus({ target }: FocusEvent<Field>) {
    stop()
    goTo(target)
    if (target.name === "reach" || target.name === "message") say(target.name)
  }

  function handleBlur({ target }: FocusEvent<Field>) {
    const reach = target.value.trim()
    if (target.name !== "reach" || !reach) return
    const kind = getReachKind(reach)
    const meant = getMeantEmail(reach)
    if (kind === "phone") say("phoneOnly")
    else if (meant) say("typo", meant)
    else if (!kind) say("badReach")
  }

  /** Everything a field needs, but its look. */
  const bind = (name: ContactField) => ({
    name,
    value: values[name],
    maxLength: MAX_LENGTHS[name],
    readOnly: status !== "writing",
    "aria-label": text.fields[name],
    "aria-required": name !== "message",
    onChange: handleChange,
    onFocus: handleFocus,
    onBlur: handleBlur,
  })

  /** Brings the visitor to what is missing. Tells whether something was. */
  function complain() {
    const missing = getMissing()
    if (!missing) return false
    const [field, topic] = missing
    stage.current!.querySelector<HTMLElement>(`[name=${field}]`)?.focus()
    say(topic)
    setProblem(text.said[topic][0])
    return true
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status !== "writing" || complain()) return
    stop()

    const { firstname, lastname, reach, message } = values
    const contact = {
      firstname,
      lastname,
      message,
      [getReachKind(reach)!]: reach,
      // Trap for bots: the API drops the messages that fill it.
      website: new FormData(event.currentTarget).get("website"),
    }
    setStatus("sending")
    setMailto(undefined)
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const { id } = await response.json()
      trackEvent("contact-sent")
      saveLastContactId(id)
      hush()
      goHome()
      setStatus("sent")
      reveal("letter")
    } catch {
      // Nothing is lost: the visitor's mail app opens with the message in it,
      // and the page says so to those who have no mail app.
      const subject = `${text.mailSubject} ${firstname} ${lastname}`
      const body = [message, "", reach].join("\n").trim()
      const url = `mailto:${AUTHOR.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`
      setMailto(url)
      say("failed")
      setStatus("writing")
      window.location.href = url
    }
  }

  function writeAgain() {
    setValues(EMPTY)
    setStatus("writing")
    say("welcome")
  }

  function handleSendHover(event: MouseEvent<HTMLElement>) {
    stop()
    goTo(event.currentTarget)
    if (getMissing()) say("notYet")
  }

  function copyEmail() {
    void navigator.clipboard?.writeText(AUTHOR.email)
    trackEvent("email-copied")
    setHasCopied(true)
    setTimeout(() => setHasCopied(false), 1800)
  }

  return {
    text,
    stage,
    values,
    status,
    isSent,
    mailto,
    problem,
    struck,
    line,
    mood,
    say,
    hush,
    cursor,
    hasCopied,
    bind,
    complain,
    getMissing,
    handleSubmit,
    handleSendHover,
    writeAgain,
    copyEmail,
  }
}

type Contact = ReturnType<typeof useContact> & {
  legalLink: string
  situation: Situation
  /** Written above the situation. */
  job: string
}

const ContactContext = createContext<Contact | undefined>(undefined)

export const ContactProvider = ContactContext.Provider

/** The form and Polémil, for the drawings of the devices. */
export function useContactForm() {
  const contact = useContext(ContactContext)
  if (!contact) throw new Error("useContactForm needs a ContactProvider")
  return contact
}
