import { motion as m } from "framer-motion"

import css from "./easterEggs.module.scss"

/** The stars that turn above the head of a dizzy dog: a line of 8 drawings. */
export default function Halo({ isLow }: { isLow: boolean }) {
  return (
    <m.span
      className={css.halo}
      data-low={isLow ? "" : undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    />
  )
}
