import { Fragment } from "react"

import { type Job } from "@/content/types"
import { cN } from "@/lib"
import css from "./experience.module.scss"

interface IJobBlockProps {
  job: Job
  missionsLabel: string
}

export default function JobBlock({ job, missionsLabel }: IJobBlockProps) {
  const { company, title, period, companyDetails, missions } = job

  return (
    <>
      <h2 className={css.company}>
        {company.split("/").map((part, index) => (
          <Fragment key={part}>
            {index > 0 && (
              <>
                /<wbr />
              </>
            )}
            {part}
          </Fragment>
        ))}
      </h2>

      <p className={css.infos}>
        {title && <strong className={css.job}>{title}</strong>}
        <span>{period}</span>
        {companyDetails && <span>{companyDetails}</span>}
      </p>

      {missions.length > 0 && (
        <>
          {/* Folded on mobile, always open on desktop: CSS shows one or the other. */}
          <details className={css.fold}>
            <summary>
              {missionsLabel}
              <span className={cN("material-icons", css.chevron)} aria-hidden>
                expand_more
              </span>
            </summary>
            <Missions missions={missions} />
          </details>
          <div className={css.open}>
            <Missions missions={missions} />
          </div>
        </>
      )}
    </>
  )
}

const Missions = ({ missions }: Pick<Job, "missions">) => (
  <ul className={css.missions}>
    {missions.map((mission) => (
      <li key={mission}>{mission}</li>
    ))}
  </ul>
)
