import { type ReactNode } from "react"

import BlocksPage from "@/components/BlocksPage"
import css from "./lostAndFound.module.scss"

interface ISceneProps {
  children: ReactNode
  previousRoute: string
  headTitle: string
  /** Written on the counter. */
  sign: string
  /** What is on the counter. */
  onCounter?: ReactNode
}

/**
 * The lost property office: its shelves and its counter, drawn to fit the
 * window. On each side, they go on in a mirror.
 */
export default function Scene({
  children,
  previousRoute,
  headTitle,
  sign,
  onCounter,
}: ISceneProps) {
  return (
    <BlocksPage
      isScene
      headTitle={headTitle}
      previousRoute={previousRoute}
      background="#1c274a"
      color="#fafaf9"
      className={css.world}
    >
      <main className={css.scene}>
        <div className={css.stage}>
          <div className={css.shelves} />
          {children}
          <div className={css.counter}>
            <div className={css.counterTop} />
            <p className={css.counterSign}>{sign}</p>
            {onCounter}
          </div>
        </div>
      </main>
    </BlocksPage>
  )
}
