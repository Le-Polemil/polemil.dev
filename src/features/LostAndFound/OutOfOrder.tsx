import Link from "next/link"
import { useEffect, useRef, useState } from "react"

import { type Pages } from "@/content/types"
import useNavigation from "@/hooks/useNavigation"
import { ArrowDrawing } from "./Arrow"
import { THINGS } from "./films"
import Label from "./Label"
import css from "./lostAndFound.module.scss"
import Scene from "./Scene"

/** An attempt lasts at least this long, in milliseconds, to be seen. */
const TRY_MS = 1400

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Does the address the visitor asked for answer now? */
const isBack = () =>
  fetch(window.location.href, { cache: "no-store" }).then(
    ({ ok }) => ok,
    () => false
  )

interface IOutOfOrderProps {
  page: Pages["500"]
  previousRoute: string
}

/**
 * The shutter is down: the site is broken, and the address may be right.
 *
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#page-suggestions-validees
 */
export default function OutOfOrder({ page, previousRoute }: IOutOfOrderProps) {
  const [attempt, setAttempt] = useState<"trying" | "failed">()
  const navigation = useNavigation()
  const isTrying = attempt === "trying"
  const isGone = useRef(false)

  useEffect(() => {
    isGone.current = false
    return () => {
      isGone.current = true
    }
  }, [])

  async function retry() {
    if (isTrying) return
    setAttempt("trying")
    const [isOpen] = await Promise.all([isBack(), wait(TRY_MS)])
    if (isGone.current) return
    if (isOpen) window.location.reload()
    else setAttempt("failed")
  }

  return (
    <Scene
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      sign={page.counter}
    >
      {/* All that shows of the shelves when the shutter goes up a little. */}
      <ul aria-hidden>
        {navigation.map(({ key, label }) => {
          const thing = THINGS[key]
          return (
            thing && (
              <li key={key} className={css.object} data-thing={thing}>
                <span className={css.link}>
                  <Label>{label}</Label>
                </span>
              </li>
            )
          )
        })}
      </ul>

      <div className={css.opening} data-attempt={attempt}>
        <div className={css.shutter}>
          <div className={css.handle} />
          <div className={css.panel}>
            <svg viewBox="0 0 340 48" className={css.wire} aria-hidden>
              <path d="M170 0L0 44M170 0L340 44" />
              <circle cx="170" cy="0" r="11" />
              <circle cx="0" cy="44" r="7" />
              <circle cx="340" cy="44" r="7" />
            </svg>
            <h1>
              <span className={css.code}>500</span> <span>{page.title}</span>
            </h1>
            <p>{page.text}</p>
            <button
              type="button"
              aria-disabled={isTrying}
              className={css.retry}
              onClick={retry}
            >
              {isTrying ? page.trying : page.retry}
            </button>
            <Link href="/" className={css.home}>
              {page.home}
            </Link>
            <p role="status" className={css.status}>
              {attempt === "failed" && page.still}
            </p>
          </div>
        </div>
      </div>

      <div className={css.guard} data-attempt={attempt} aria-hidden>
        <ArrowDrawing />
      </div>
    </Scene>
  )
}
