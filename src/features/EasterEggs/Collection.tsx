import { useEffect, useRef } from "react"

import { type EasterEggsTexts, type EggKey } from "@/content/types"
import css from "./easterEggs.module.scss"
import { EGGS, getPicture } from "./eggs"

interface ICollectionProps {
  texts: EasterEggsTexts
  found: EggKey[]
  onRestart: () => void
  onClose: () => void
}

/**
 * The pictures have the dog at the bottom: how far up to move them, so that it
 * is in the middle.
 */
const LIFT = { run: "-15.5%", head: "-5.5%", sit: "-1%" }

/** The caught dogs, and the shadow of the others, without any hint. */
export default function Collection({
  texts,
  found,
  onRestart,
  onClose,
}: ICollectionProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  useEffect(() => dialog.current!.showModal(), [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="collection-title"
      className={css.collection}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && close()}
      onKeyDown={(event) => event.stopPropagation()} // Arrows.tsx would leave the page
    >
      <div className={css.content}>
        <header>
          <h2 id="collection-title">
            {texts.title}{" "}
            <b>
              {found.length}/{EGGS.length}
            </b>
          </h2>
          <button type="button" aria-label={texts.close} onClick={close}>
            <span className="material-icons" aria-hidden>
              close
            </span>
          </button>
        </header>

        <p>{found.length === EGGS.length ? texts.done : texts.intro}</p>

        <ul>
          {EGGS.map((egg) => {
            const isFound = found.includes(egg.key)
            return (
              <li key={egg.key} data-found={isFound || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getPicture(egg.key)}
                  alt={isFound ? texts.eggs[egg.key] : texts.hidden}
                  style={{ translate: `0 ${LIFT[egg.pose]}` }}
                />
              </li>
            )
          })}
        </ul>

        <button
          type="button"
          className={css.restart}
          onClick={() => {
            onRestart()
            close()
          }}
        >
          {texts.restart}
        </button>
      </div>
    </dialog>
  )
}
