import { motion as m, useIsPresent } from "framer-motion"
import { type CSSProperties, type ReactNode } from "react"

import { stay } from "@/animations/pageContainer"
import Header from "@/components/Header"
import PageHead from "@/components/PageHead"
import useSweepOrigin from "@/hooks/useSweepOrigin"
import { cN } from "@/lib"
import css from "./blocksPage.module.scss"

interface IBlocksPageProps {
  children: ReactNode
  previousRoute: string
  headTitle: string
  /** Colour of the header and of the background that sweeps the screen. */
  background: string
  /** Colour of the text on `background`. */
  color: string
  /** Colour of the dot of the logo, when white does not show on `background`. */
  dot?: string
  /**
   * The page is one drawing, and its links are in it: the header lies over it,
   * without the menu.
   */
  isScene?: boolean
  className?: string
  /** To lay the menu over the page, or to hide it. */
  headerClassName?: string
}

/**
 * Frame of the pages made of flat colour blocks: header, full screen background
 * and entrance. Pages using it set `hasOwnHeader`, see _app.tsx. The blocks
 * animate themselves, with the tools of styles/_blocks.scss.
 */
export default function BlocksPage({
  children,
  previousRoute,
  headTitle,
  background,
  color,
  dot,
  isScene,
  className,
  headerClassName,
}: IBlocksPageProps) {
  const isPresent = useIsPresent()
  const origin = useSweepOrigin(previousRoute)

  return (
    <m.div
      className={cN(css.page, !isPresent && css.leaving, className)}
      data-from={origin}
      style={
        {
          "--page-bg": background,
          "--page-ink": color,
          "--logo-dot": dot,
        } as CSSProperties
      }
      exit={stay}
    >
      <PageHead title={headTitle} />

      <div className={css.background} />

      <div className={cN(css.scroller, "no-scrollbar")}>
        <div className={cN(css.header, isScene && css.over, headerClassName)}>
          <Header isBare={isScene} />
        </div>
        {children}
      </div>
    </m.div>
  )
}
