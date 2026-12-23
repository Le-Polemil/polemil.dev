import { type GetStaticPaths, type InferGetStaticPropsType } from "next"
import { useRouter } from "next/router"
import { useEffect, useRef } from "react"

import BlocksPage from "@/components/BlocksPage"
import { getProjects } from "@/content"
import { LOCALES } from "@/content/locales"
import { staticProps } from "@/content/staticProps"
import { type ProjectFamily } from "@/content/types"
import Projects from "@/features/Projects"
import { type IPageProps } from "@/types"

/** [background, text] */
const COLORS: Record<ProjectFamily, [string, string]> = {
  clients: ["#17506b", "#fafaf9"],
  personal: ["#97a58d", "#292524"],
  articles: ["#eadbbd", "#292524"],
}

/**
 * The list on /projects, one project on /projects/<key>. A single file for
 * both, so that _app.tsx does not play a page change between them.
 */
export default function ProjectsPage({
  previousRoute,
  page,
  projects,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  const key = useProjectKey()
  const project = projects.find((item) => item.key === key)
  const [background, color] = COLORS[project?.family ?? "clients"]

  return (
    <BlocksPage
      headTitle={project?.name ?? page.title}
      previousRoute={previousRoute}
      background={background}
      color={color}
    >
      <Projects page={page} projects={projects} project={project} />
    </BlocksPage>
  )
}
ProjectsPage.hasOwnHeader = true

/** The key in the address. Kept as it was once the visitor is on another page. */
function useProjectKey() {
  const { pathname, query } = useRouter()
  const isHere = pathname.startsWith("/projects")
  const last = useRef<string>()
  const key = isHere ? query.key?.[0] : last.current

  useEffect(() => {
    last.current = key
  }, [key])

  return key
}

export const getStaticPaths: GetStaticPaths = () => ({
  paths: LOCALES.flatMap((locale) => [
    { params: { key: [] }, locale },
    ...getProjects(locale).map(({ key }) => ({
      params: { key: [key] },
      locale,
    })),
  ]),
  fallback: false,
})

export const getStaticProps = staticProps("projects", (locale) => ({
  projects: getProjects(locale),
}))
