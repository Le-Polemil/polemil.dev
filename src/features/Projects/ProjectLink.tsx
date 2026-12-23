import Link from "next/link"
import { type ComponentProps, createContext, useContext } from "react"

interface IProjectLinkProps extends Omit<
  ComponentProps<typeof Link>,
  "href" | "scroll" | "shallow"
> {
  /** Empty for the list. */
  projectKey?: string
}

/** Opens a project, or the list without a key. Filled by Projects.tsx. */
export const OpenProjectContext = createContext<(key?: string) => void>(
  () => {}
)

export const getProjectUrl = (key = "") => `/projects${key && `/${key}`}`

/**
 * A link that stays on the Projects page. Every project is already in the
 * props, so nothing is fetched. See useProjectNavigation for the animation.
 */
export default function ProjectLink({
  projectKey = "",
  onClick,
  ...props
}: IProjectLinkProps) {
  const openProject = useContext(OpenProjectContext)

  return (
    <Link
      {...props}
      href={getProjectUrl(projectKey)}
      data-project={projectKey}
      onClick={(event) => {
        onClick?.(event)
        const isPlain =
          !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
        if (event.defaultPrevented || !isPlain) return
        event.preventDefault()
        openProject(projectKey || undefined)
      }}
      prefetch={false}
      scroll={false}
      shallow
    />
  )
}
