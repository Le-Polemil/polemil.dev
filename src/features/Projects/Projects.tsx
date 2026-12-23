import { useMemo, useState } from "react"

import { type Pages, type Project } from "@/content/types"
import ProjectList from "./ProjectList"
import ProjectPage from "./ProjectPage"
import { OpenProjectContext } from "./ProjectLink"
import css from "./projects.module.scss"
import useProjectNavigation from "./useProjectNavigation"

interface IProjectsProps {
  page: Pages["projects"]
  projects: Project[]
  /** The open project. Without it, the list is displayed. */
  project?: Project
}

/** The projects by family around a showcase, or the page of one of them. */
export default function Projects({ page, projects, project }: IProjectsProps) {
  const byKey = useMemo(
    () => Object.fromEntries(projects.map((item) => [item.key, item])),
    [projects]
  )
  const [shownKey, setShownKey] = useState(projects[0].key)
  const { root, isEntering, goTo } = useProjectNavigation({
    projects,
    current: project?.key,
    // Back on the list, the showcase holds the project that was open.
    onOpen: setShownKey,
  })

  return (
    <div
      ref={root}
      className={css.root}
      data-entering={isEntering || undefined}
    >
      <OpenProjectContext.Provider value={goTo}>
        {project ? (
          <ProjectPage page={page} projects={projects} project={project} />
        ) : (
          <ProjectList
            page={page}
            projects={projects}
            byKey={byKey}
            shown={byKey[shownKey]}
            onShow={setShownKey}
          />
        )}
      </OpenProjectContext.Provider>
    </div>
  )
}
