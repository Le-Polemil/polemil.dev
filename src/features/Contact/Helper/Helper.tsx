import { type ReactNode, useEffect, useRef } from "react"
import { useReadLocalStorage } from "usehooks-ts"

import { type ContactLines } from "@/content/types"
import { ARROW_PATH } from "@/lib/popArrow"
import { setSound } from "@/lib/sound"
import createCompanion from "./companion"
import css from "./helper.module.scss"

interface IHelperProps {
  children: ReactNode
  lines: ContactLines
  /** What he says first: "sent" and "again" go with the thanks. */
  welcome?: "welcome" | "sent" | "again"
  /** The message could not be sent. */
  hasFailed?: boolean
}

/** The page slides in for 0.4s. */
const DELAY_MS = 550

/**
 * Polémil, the cursor of the home page, beside the contact form. He only helps
 * with what the form already tells, so he is hidden from screen readers.
 */
export default function Helper({
  children,
  lines,
  welcome = "welcome",
  hasFailed,
}: IHelperProps) {
  const root = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const him = useRef<HTMLDivElement>(null)
  const companion = useRef<ReturnType<typeof createCompanion>>()
  // The switch is on the home page.
  const hasSound = useReadLocalStorage<boolean>("sound", {
    initializeWithValue: false,
  })

  useEffect(() => setSound(hasSound ?? true), [hasSound])

  useEffect(() => {
    companion.current = createCompanion({
      root: root.current!,
      strip: strip.current!,
      him: him.current!,
      lines,
      welcome,
      delay: DELAY_MS,
    })
    return companion.current.destroy
  }, [lines, welcome])

  useEffect(() => {
    if (hasFailed) companion.current?.say(lines.failed)
  }, [lines, hasFailed])

  return (
    <div ref={root} className={css.root}>
      <div ref={strip} className={css.strip} aria-hidden>
        <div ref={him} className={css.polemil} data-state="away">
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path d={ARROW_PATH} />
          </svg>
          <span>Polémil</span>
          <p className={css.said} data-on="false" />
        </div>
      </div>
      {children}
    </div>
  )
}
