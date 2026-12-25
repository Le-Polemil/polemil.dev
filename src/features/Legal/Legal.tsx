import { type CSSProperties, useEffect, useState } from "react"

import { type Pages } from "@/content/types"
import { AUTHOR, cN } from "@/lib"
import { hasRefused, isRefusedByBrowser, setRefused } from "@/lib/visits"
import css from "./legal.module.scss"

type Status = "counted" | "refused" | "byBrowser"

const getStatus = (): Status => {
  if (isRefusedByBrowser()) return "byBrowser"
  return hasRefused() ? "refused" : "counted"
}

const getLongest = (lines: string[]) =>
  Math.max(...lines.map((line) => line.length))

const at = (i: number) => ({ "--i": i }) as CSSProperties

export default function Legal({ page }: { page: Pages["legal"] }) {
  const { site, count, form, browser, rights } = page
  /** Unknown until the page is in the browser. */
  const [status, setStatus] = useState<Status>()

  useEffect(() => setStatus(getStatus()), [])

  function toggle() {
    setRefused(status === "counted")
    setStatus(getStatus())
  }

  return (
    <main className={css.main}>
      <h1
        className={css.title}
        style={{ "--chars": getLongest(page.title) } as CSSProperties}
      >
        {page.title.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h1>

      <section className={cN(css.block, css.count)} style={at(1)}>
        <h2>{count.title}</h2>
        <p>{count.text}</p>
        <div className={css.choice}>
          <p role="status">{status && count[status]}</p>
          {status && status !== "byBrowser" && (
            <button type="button" className={css.button} onClick={toggle}>
              {status === "counted" ? count.refuse : count.accept}
            </button>
          )}
        </div>
      </section>

      <section className={cN(css.block, css.site)} style={at(2)}>
        <h2>{site.title}</h2>
        <p>{site.text}</p>
        <p>
          {site.host}
          {site.hostDetails.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </section>

      <section className={cN(css.block, css.form)} style={at(3)}>
        <h2>{form.title}</h2>
        <p>{form.text}</p>
      </section>

      <section className={cN(css.block, css.browser)} style={at(4)}>
        <h2>{browser.title}</h2>
        <p>{browser.text}</p>
      </section>

      <section className={cN(css.block, css.rights)} style={at(5)}>
        <h2>{rights.title}</h2>
        <p>{rights.text}</p>
        <a href={`mailto:${AUTHOR.email}`}>{AUTHOR.email}</a>
      </section>
    </main>
  )
}
