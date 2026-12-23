import { cN } from "@/lib"
import {
  Articles,
  ExternalLinks,
  Facts,
  type Labels,
  Picture,
} from "./ProjectInfos"
import ProjectLink from "./ProjectLink"
import css from "./projects.module.scss"
import { type Project } from "@/content/types"

interface IProjectPreviewProps {
  project: Project
  labels: Labels
  sizes: string
}

/** A project in short, for the showcase on desktop and the sheet on mobile. */
export default function ProjectPreview({
  project,
  labels,
  sizes,
}: IProjectPreviewProps) {
  const { key, name, image, summary, subTitle, description } = project

  return (
    <>
      <Picture project={project} className={css.previewImage} sizes={sizes} />
      <div className={cN(css.previewText, !image && css.withoutImage)}>
        <h2 data-part="title" tabIndex={-1} data-long={name.length > 24}>
          {name}
        </h2>
        <p>{summary ?? (image ? subTitle : description)}</p>
        <Articles project={project} />
        <Facts
          project={project}
          labels={labels}
          only={["company", "status", "dates"]}
        />
        <p className={css.links}>
          <ProjectLink
            projectKey={key}
            className={css.button}
            aria-label={labels.moreAbout.replace("{name}", name)}
          >
            {labels.more}
          </ProjectLink>
          <ExternalLinks project={project} labels={labels} />
        </p>
      </div>
    </>
  )
}
