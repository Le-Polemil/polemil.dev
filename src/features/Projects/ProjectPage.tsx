import { type CSSProperties } from "react"

import { type Pages, type Project, type ProjectFamily } from "@/content/types"
import { cN } from "@/lib"
import { Articles, ExternalLinks, Facts, Picture } from "./ProjectInfos"
import ProjectLink from "./ProjectLink"
import css from "./projects.module.scss"
import { getNeighbour } from "./useProjectNavigation"

interface IProjectPageProps {
  page: Pages["projects"]
  projects: Project[]
  project: Project
}

const FAMILIES: ProjectFamily[] = ["clients", "personal", "articles"]

/** Sizes of the title, so that its longest word fits. */
function getTitleSizes(name: string) {
  const longest = Math.max(...name.split(/\s+/).map((word) => word.length))
  const max = name.length <= 12 ? 180 : name.length <= 24 ? 150 : 100
  return {
    // Pixels of the mockup, then percents of the width of a phone.
    "--title": Math.min(max, 992 / (longest * 0.58)).toFixed(1),
    "--title-mobile": `${Math.min(15, 88 / (longest * 0.7)).toFixed(1)}vw`,
  } as CSSProperties
}

export default function ProjectPage({
  page,
  projects,
  project,
}: IProjectPageProps) {
  const { labels } = page
  const { key, name, family, image, description, features } = project
  const relatives = projects.filter((item) => item.family === family)

  return (
    <main
      className={cN(css.project, !image && css.withoutImage)}
      data-part="page"
    >
      <ProjectLink className={css.back}>
        <strong>{projects.length}</strong>
        <span>
          <Icon name="arrow_back" />
          {labels.all}
        </span>
      </ProjectLink>

      <h1
        data-part="title"
        tabIndex={-1}
        className={css.projectTitle}
        style={getTitleSizes(name)}
      >
        {name}
      </h1>

      <div className={css.content} key={key}>
        <Picture
          project={project}
          className={css.projectImage}
          sizes="(min-width: 1024px) 59vw, 100vw"
          isEager
        />

        <div className={css.projectLinks}>
          <Articles project={project} />
          <p className={css.links}>
            <ExternalLinks project={project} labels={labels} />
          </p>
        </div>

        <div className={css.text}>
          <p>{description}</p>
          {features && (
            <>
              <h2>{features.title ?? labels.features}</h2>
              <ul>
                {features.list.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className={css.projectFacts}>
          <Facts
            project={project}
            labels={labels}
            only={["role", "company", "status", "dates", "skills"]}
          />
        </div>

        <nav className={css.relatives} aria-label={page[family].title}>
          <h2>
            {page[family].title} <b>{relatives.length}</b>
          </h2>
          <ul>
            {relatives.map((relative) => (
              <li key={relative.key}>
                <ProjectLink
                  projectKey={relative.key}
                  aria-current={relative.key === key ? "page" : undefined}
                >
                  {relative.name}
                </ProjectLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={css.neighbours} aria-label={labels.all}>
          {([-1, 1] as const).map((step) => {
            const neighbour = getNeighbour(projects, key, step)
            return (
              <ProjectLink key={step} projectKey={neighbour.key}>
                <span>
                  {step < 0 && <Icon name="arrow_back" />}
                  {step < 0 ? labels.previous : labels.next}
                  {step > 0 && <Icon name="arrow_forward" />}
                </span>
                <strong>{neighbour.name}</strong>
              </ProjectLink>
            )
          })}
        </nav>
      </div>

      <nav className={css.families} aria-label={labels.all}>
        {FAMILIES.filter((item) => item !== family).map((item) => (
          <ProjectLink key={item} className={css[item]}>
            <b>{projects.filter((other) => other.family === item).length}</b>
            {page[item].title}
          </ProjectLink>
        ))}
      </nav>
    </main>
  )
}

const Icon = ({ name }: { name: string }) => (
  <span className="material-icons" aria-hidden>
    {name}
  </span>
)
