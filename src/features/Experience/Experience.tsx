import { type CSSProperties } from "react"

import { type Education, type Job, type Pages } from "@/content/types"
import { cN } from "@/lib"
import Diplomas from "./Diplomas"
import JobBlock from "./JobBlock"
import css from "./experience.module.scss"

interface IExperienceProps {
  jobs: Job[]
  educations: Education[]
  labels: Pages["timeline"]
}

/**
 * Jobs from the newest to the oldest, turning around the diplomas. The place
 * and the colours of a job are set by its key in experience.module.scss.
 *
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#BlocsExperience.dc.html
 */
export default function Experience({
  jobs,
  educations,
  labels,
}: IExperienceProps) {
  return (
    <main className={css.main}>
      <h1 className={css.title}>{labels.title}</h1>

      <ol className={css.grid}>
        {jobs.map((job, index) => (
          <li
            key={job.key}
            className={cN(css.block, css[job.key])}
            style={{ "--i": index } as CSSProperties}
          >
            <JobBlock job={job} missionsLabel={labels.missions} />
          </li>
        ))}
        <li
          className={cN(css.block, css.diplomas)}
          data-egg="cap"
          style={{ "--i": jobs.length } as CSSProperties}
        >
          <Diplomas title={labels.diplomas} educations={educations} />
        </li>
      </ol>
    </main>
  )
}
