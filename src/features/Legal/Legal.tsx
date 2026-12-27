import { type CSSProperties, useEffect, useRef, useState } from "react"

import { useEventCallback } from "usehooks-ts"

import { type Pages } from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
import { loadPicture } from "@/features/EasterEggs/eggs"
import { AUTHOR } from "@/lib"
import { ARROW_PATH } from "@/lib/popArrow"
import { hasRefused, isRefusedByBrowser, setRefused } from "@/lib/visits"
import createHighlighter from "./highlighter"
import css from "./legal.module.scss"

type Status = "counted" | "refused" | "byBrowser"

const getStatus = (): Status => {
  if (isRefusedByBrowser()) return "byBrowser"
  return hasRefused() ? "refused" : "counted"
}

const getLongest = (lines: string[]) =>
  Math.max(...lines.map((line) => line.length))

/** A text in which the words between ** ** are highlighted. */
const Marked = ({ children }: { children: string }) =>
  children
    .split("**")
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))

/**
 * A plain text page. Polémil, the cursor of the home page, highlights the
 * essentials as they come into sight: the yellow alone tells the whole page.
 */
export default function Legal({ page }: { page: Pages["legal"] }) {
  const { site, count, form, browser, rights } = page
  /** Unknown until the page is in the browser. */
  const [status, setStatus] = useState<Status>()
  const sheet = useRef<HTMLElement>(null)
  const ink = useRef<HTMLDivElement>(null)
  const him = useRef<HTMLDivElement>(null)

  const { isFound, reveal } = useEasterEggs()
  const isDogFound = isFound("legal")
  // The shy dog felt safe down there: nobody reads this page to the end.
  const onEnd = useEventCallback(() => reveal("legal"))

  useEffect(() => setStatus(getStatus()), [])

  // Her first drawings are shown only once: they must be there in time.
  useEffect(() => {
    if (!isDogFound) void loadPicture("legal-loop")
  }, [isDogFound])

  useEffect(
    () =>
      createHighlighter({
        sheet: sheet.current!,
        ink: ink.current!,
        him: him.current!,
        onEnd,
      }),
    [page, onEnd]
  )

  function toggle() {
    setRefused(status === "counted")
    setStatus(getStatus())
  }

  return (
    <main ref={sheet} className={css.main}>
      <div ref={ink} className={css.ink} aria-hidden />

      <h1
        className={css.title}
        style={
          {
            "--line": getLongest(page.title),
            "--chars": page.title.join(" ").length,
          } as CSSProperties
        }
      >
        {page.title.map((line) => (
          <span key={line}>
            <mark>{line}</mark>{" "}
          </span>
        ))}
      </h1>

      <section>
        <h2>{site.title}</h2>
        <div>
          <p>
            <Marked>{site.text}</Marked>
          </p>
          <p>
            {site.host}
            {site.hostDetails.map((line) => (
              <span key={line} className={css.line}>
                <Marked>{line}</Marked>
              </span>
            ))}
          </p>
        </div>
      </section>

      <section>
        <h2>{form.title}</h2>
        <p>
          <Marked>{form.text}</Marked>
        </p>
      </section>

      <section>
        <h2>{browser.title}</h2>
        <p>
          <Marked>{browser.text}</Marked>
        </p>
      </section>

      <section>
        <h2>{count.title}</h2>
        <div>
          <p>
            <Marked>{count.text}</Marked>
          </p>
          <div className={css.choice}>
            <p role="status">{status && count[status]}</p>
            {status && status !== "byBrowser" && (
              <button type="button" onClick={toggle}>
                {status === "counted" ? count.refuse : count.accept}
              </button>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2>{rights.title}</h2>
        <div>
          <p>
            <Marked>{rights.text}</Marked>
          </p>
          <a href={`mailto:${AUTHOR.email}`}>
            <mark>{AUTHOR.email}</mark>
          </a>
          {/* One last stroke under the page, for the shy dog to hide behind. */}
          <div className={css.edge} data-egg="legal" aria-hidden>
            <mark>
              <span />
            </mark>
          </div>
        </div>
      </section>

      <div ref={him} className={css.him} aria-hidden>
        <svg viewBox="0 0 24 24" width="24" height="24">
          <path d={ARROW_PATH} />
        </svg>
        <span>Polémil</span>
      </div>
    </main>
  )
}
