import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { type Pages, type Project } from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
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

  // Looking at the versions of this site from the oldest to the newest brings
  // out a dog, in the showcase, in the sheet or from page to page.
  const { reveal } = useEasterEggs()
  const seen = useRef<string[]>([])
  const { list } = page.personal.versions
  const handleSee = useCallback(
    (key: string) => {
      const versions = list.map((version) => version.key).reverse()
      seen.current = [...seen.current, key].slice(-versions.length)
      if (seen.current.join() === versions.join()) reveal("versions")
    },
    [list, reveal]
  )
  useEffect(() => handleSee(shownKey), [handleSee, shownKey])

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
            onSee={handleSee}
          />
        )}
      </OpenProjectContext.Provider>
    </div>
  )
}
