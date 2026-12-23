import { AnimatePresence, motion as m, useReducedMotion } from "framer-motion"

import { type Project } from "@/content/types"
import { type Labels } from "./ProjectInfos"
import ProjectPreview from "./ProjectPreview"
import css from "./projects.module.scss"

interface IShowcaseProps {
  project: Project
  labels: Labels
  /** 1 when the project comes after the last one in the list, otherwise -1. */
  direction: 1 | -1
}

const ease = [0.2, 0.75, 0.2, 1]

/** The old project is wiped away, up or down, over the new one. */
const variants = {
  hidden: { zIndex: 0 },
  shown: { zIndex: 0, clipPath: "inset(0% 0 0% 0)" },
  wiped: (direction: number) => ({
    zIndex: 1,
    clipPath: direction > 0 ? "inset(0% 0 100% 0)" : "inset(100% 0 0% 0)",
    transition: { duration: 0.42, ease, zIndex: { duration: 0 } },
  }),
}

export default function Showcase({
  project,
  labels,
  direction,
}: IShowcaseProps) {
  const isStill = useReducedMotion()

  return (
    <article className={css.showcase} data-preview={project.key}>
      <AnimatePresence initial={false} custom={isStill ? 0 : direction}>
        <m.div
          key={project.key}
          className={css.showcaseProject}
          data-direction={direction}
          custom={direction}
          variants={variants}
          initial="hidden"
          animate="shown"
          exit={isStill ? { opacity: 0, transition: { duration: 0 } } : "wiped"}
        >
          <ProjectPreview project={project} labels={labels} sizes="33vw" />
        </m.div>
      </AnimatePresence>
    </article>
  )
}
